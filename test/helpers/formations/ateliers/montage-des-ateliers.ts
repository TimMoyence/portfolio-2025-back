import { createHash } from 'node:crypto';
import { APP_GUARD } from '@nestjs/core';
import { ThrottlerGuard, ThrottlerModule } from '@nestjs/throttler';
import type { ModuleMetadata } from '@nestjs/common';
import { Test } from '@nestjs/testing';
import request from 'supertest';
import type { ReglagesOpenAi } from '../../../../src/common/infrastructure/llm/reglages-openai';
import {
  CorrigerUnAtelierUseCase,
  type ReponseACorriger,
} from '../../../../src/modules/ateliers/application/CorrigerUnAtelier.useCase';
import {
  EpreuvesDeCalcul,
  type EpreuveEmise,
} from '../../../../src/modules/ateliers/application/EpreuvesDeCalcul';
import type {
  AvisSurUnCritere,
  Correction,
  CorrectionRendue,
  JugementDUnCritere,
} from '../../../../src/modules/ateliers/domain/Correction';
import type {
  CorrectionAGarder,
  CorrectionsRepository,
} from '../../../../src/modules/ateliers/domain/ports';
import { CorrecteurOpenAi } from '../../../../src/modules/ateliers/infrastructure/CorrecteurOpenAi.service';
import { AteliersController } from '../../../../src/modules/ateliers/interfaces/Ateliers.controller';
import {
  ATELIER,
  buildJugement,
  buildJugements,
  REPONSE,
} from '../../../factories/ateliers/jugements.factory';
import { createChatOpenAIFactoryQuiInvoque } from '../../../factories/audits/section-generator.factory';
import {
  applicationDeLaSuite,
  bootstrapTestApp,
  derriereUnProxy,
  serveurHttpDe,
} from '../../http/nest-test-app';

const DIFFICULTE_DES_TESTS = 4;
const SAISIE_HUMAINE_MS = 5_000;

export const CORRIGEE = { status: 200, statut: 'corrigee' };

const REGLAGES: ReglagesOpenAi = {
  openAiApiKey: 'cle-de-test',
  llmModel: 'modele-de-test',
  llmInflightMax: 1_000,
};

export function bitsANulEnTete(texte: string): number {
  const bits = [...createHash('sha256').update(texte).digest()]
    .map((octet) => octet.toString(2).padStart(8, '0'))
    .join('');
  return bits.indexOf('1');
}

export function resoudre(
  { jeton, difficulte }: EpreuveEmise,
  apresLaSolution = -1,
): number {
  let solution = apresLaSolution + 1;
  while (bitsANulEnTete(`${jeton}:${solution}`) < difficulte) solution += 1;
  return solution;
}

export function solutionFausse({ jeton, difficulte }: EpreuveEmise): number {
  let solution = 0;
  while (bitsANulEnTete(`${jeton}:${solution}`) >= difficulte) solution += 1;
  return solution;
}

interface OptionsDeMontage {
  readonly reglages?: Partial<ReglagesOpenAi>;
  readonly corrections?: CorrectionsRepository;
}

export function monterLesAteliers({
  reglages = {},
  corrections,
}: OptionsDeMontage = {}) {
  const invoke = jest.fn();
  const garder = jest.fn<Promise<void>, [CorrectionAGarder]>();
  const fabrique = createChatOpenAIFactoryQuiInvoque(invoke);
  const epreuves = new EpreuvesDeCalcul(DIFFICULTE_DES_TESTS);
  const corriger = new CorrigerUnAtelierUseCase(
    new CorrecteurOpenAi({ ...REGLAGES, ...reglages }, fabrique),
    corrections ?? { garder },
    epreuves,
  );

  beforeEach(() => {
    invoke.mockReset();
    garder.mockReset().mockResolvedValue(undefined);
    lIARend(buildJugements());
  });

  const lIARend = (jugements: readonly JugementDUnCritere[]): void => {
    invoke.mockResolvedValue({ jugements });
  };

  const corrigerLaReponse = (
    reponse: string = REPONSE,
    surcharge: Partial<ReponseACorriger> = {},
  ): Promise<Correction> => {
    const atelier = surcharge.atelier ?? ATELIER;
    const epreuve = epreuves.emettre(atelier);
    return corriger.execute({
      atelier,
      langue: 'fr',
      reponse,
      epreuve: epreuve.jeton,
      solution: resoudre(epreuve),
      ...surcharge,
    });
  };

  const avisSurLeCritere = async (
    critere: string,
    jugements: readonly JugementDUnCritere[],
    reponse: string,
    surcharge: Partial<ReponseACorriger> = {},
  ): Promise<AvisSurUnCritere | undefined> => {
    lIARend(jugements);
    const { criteres } = avisRendu(await corrigerLaReponse(reponse, surcharge));
    return criteres.find(({ id }) => id === critere);
  };

  const avisSurLaCitation = (
    critere: string,
    citation: string,
    reponse: string,
    surcharge: Partial<ReponseACorriger> = {},
  ) =>
    avisSurLeCritere(
      critere,
      [buildJugement({ critere, citation })],
      reponse,
      surcharge,
    );

  const avisSurLeConseil = (
    critere: string,
    conseil: string,
    reponse: string,
    surcharge: Partial<ReponseACorriger> = {},
  ) =>
    avisSurLeCritere(
      critere,
      [buildJugement({ critere, rempli: false, citation: '', conseil })],
      reponse,
      surcharge,
    );

  return {
    invoke,
    garder,
    epreuves,
    corriger,
    lIARend,
    corrigerLaReponse,
    avisSurLeCritere,
    avisSurLaCitation,
    avisSurLeConseil,
  };
}

export function avisRendu(correction: Correction): CorrectionRendue {
  expect(correction).toMatchObject({ statut: 'corrigee' });
  return correction as CorrectionRendue;
}

export function applicationDesAteliers(
  options: OptionsDeMontage = {},
  voisins: Pick<ModuleMetadata, 'controllers' | 'providers'> = {},
) {
  const montage = monterLesAteliers(options);
  const app = applicationDeLaSuite(async () =>
    bootstrapTestApp(
      await Test.createTestingModule({
        imports: [ThrottlerModule.forRoot([{ ttl: 60_000, limit: 30 }])],
        controllers: [AteliersController, ...(voisins.controllers ?? [])],
        providers: [
          { provide: APP_GUARD, useClass: ThrottlerGuard },
          {
            provide: CorrigerUnAtelierUseCase,
            useValue: montage.corriger,
          },
          { provide: EpreuvesDeCalcul, useValue: montage.epreuves },
          ...(voisins.providers ?? []),
        ],
      }).compile(),
      derriereUnProxy,
    ),
  );
  let adresses = 0;

  const demanderUneEpreuve = (atelier: string = ATELIER, ip?: string) =>
    request(serveurHttpDe(app()))
      .get(`/api/ateliers/${atelier}/epreuve`)
      .set('X-Forwarded-For', ip ?? nouvelleAdresse());

  const envoyer = (
    corps: Record<string, unknown>,
    { atelier = ATELIER, ip }: { atelier?: string; ip?: string } = {},
  ) =>
    request(serveurHttpDe(app()))
      .post(`/api/ateliers/${atelier}/corrections`)
      .set('X-Forwarded-For', ip ?? nouvelleAdresse())
      .send(corps);

  const issueDe = async (corps: Record<string, unknown>) => {
    const { status, body } = await envoyer(corps);
    return { status, statut: (body as Correction).statut };
  };

  const nouvelleAdresse = (): string => {
    adresses += 1;
    return `198.51.${Math.floor(adresses / 250)}.${(adresses % 250) + 1}`;
  };

  const corpsValide = (
    surcharge: Record<string, unknown> = {},
    atelier: string = ATELIER,
  ): Record<string, unknown> => {
    const epreuve = montage.epreuves.emettre(atelier);
    return {
      langue: 'fr',
      reponse: REPONSE,
      epreuve: epreuve.jeton,
      solution: resoudre(epreuve),
      website: '',
      formFillDurationMs: SAISIE_HUMAINE_MS,
      ...surcharge,
    };
  };

  return { ...montage, app, demanderUneEpreuve, envoyer, issueDe, corpsValide };
}
