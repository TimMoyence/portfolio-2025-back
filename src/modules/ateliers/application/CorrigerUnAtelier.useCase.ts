import { Inject, Injectable, Logger } from '@nestjs/common';
import { jourAParis } from '../../../common/domain/dates/jour-a-paris';
import { ResourceNotFoundError } from '../../../common/domain/errors/ResourceNotFoundError';
import { longueurDeTexte } from '../../../common/domain/texte/formats/longueur-de-texte';
import type { SupportedLocale } from '../../../common/domain/value-objects/LocaleCode';
import { type Atelier, LONGUEUR_MIN_DE_LA_REPONSE } from '../domain/Atelier';
import {
  ecarterLesConsignes,
  type ReponseTriee,
} from '../domain/avis/ecarter-les-consignes';
import { avisEnLangue, rendreLAvis } from '../domain/avis/rendre-l-avis';
import { atelierDe } from '../domain/contenus';
import type {
  Correction,
  CorrectionRendue,
  JugementDUnCritere,
} from '../domain/Correction';
import {
  CORRECTEUR_D_ATELIER,
  CORRECTIONS_REPOSITORY,
  type CorrecteurDAtelier,
  type CorrectionsRepository,
} from '../domain/ports';
import { EpreuvesDeCalcul } from './EpreuvesDeCalcul';

export interface ReponseACorriger {
  readonly atelier: string;
  readonly langue: SupportedLocale;
  readonly reponse: string;
  readonly epreuve?: string;
  readonly solution?: number;
}

@Injectable()
export class CorrigerUnAtelierUseCase {
  private readonly logger = new Logger(CorrigerUnAtelierUseCase.name);

  constructor(
    @Inject(CORRECTEUR_D_ATELIER)
    private readonly correcteur: CorrecteurDAtelier,
    @Inject(CORRECTIONS_REPOSITORY)
    private readonly corrections: CorrectionsRepository,
    private readonly epreuves: EpreuvesDeCalcul,
  ) {}

  async execute(demande: ReponseACorriger): Promise<Correction> {
    const atelier = atelierDe(demande.atelier, demande.langue);
    if (atelier === undefined) {
      throw new ResourceNotFoundError('Atelier introuvable');
    }
    this.epreuves.consommer(demande.atelier, demande.epreuve, demande.solution);

    const triee = ecarterLesConsignes(demande.reponse);
    if (longueurDeTexte(triee.texteALire) < LONGUEUR_MIN_DE_LA_REPONSE) {
      return this.corrigee(atelier, [], triee, demande.langue);
    }
    const jugements = await this.juger(atelier, demande.langue, triee);
    if (jugements.length === 0) return { statut: 'indisponible' };

    const correction = this.corrigee(atelier, jugements, triee, demande.langue);
    await this.garder(demande, correction);
    return correction;
  }

  private corrigee(
    { criteres }: Atelier,
    jugements: readonly JugementDUnCritere[],
    triee: ReponseTriee,
    langue: SupportedLocale,
  ): CorrectionRendue {
    return {
      statut: 'corrigee',
      criteres: rendreLAvis(criteres, jugements, triee).map((avis) =>
        avisEnLangue(avis, langue),
      ),
      passagesEcartes: triee.passagesEcartes,
    };
  }

  private async juger(
    atelier: Atelier,
    langue: SupportedLocale,
    { texteALire }: ReponseTriee,
  ): Promise<readonly JugementDUnCritere[]> {
    try {
      const jugements = await this.correcteur.juger(
        atelier,
        langue,
        texteALire,
      );
      return jugements.filter(({ critere }) =>
        atelier.criteres.some(({ id }) => id === critere),
      );
    } catch (erreur) {
      this.journaliser('correction indisponible', erreur);
      return [];
    }
  }

  private async garder(
    { atelier, langue }: ReponseACorriger,
    { criteres }: CorrectionRendue,
  ): Promise<void> {
    try {
      await this.corrections.garder({
        atelier,
        langue,
        jour: jourAParis(new Date()),
        etats: Object.fromEntries(criteres.map(({ id, etat }) => [id, etat])),
      });
    } catch (erreur) {
      this.journaliser('états de la correction non gardés', erreur);
    }
  }

  private journaliser(constat: string, erreur: unknown): void {
    const { name, status } = (
      erreur instanceof Error ? erreur : { name: typeof erreur }
    ) as { name: string; status?: unknown };
    this.logger.warn(
      typeof status === 'number'
        ? `${constat} : ${name} ${status}`
        : `${constat} : ${name}`,
    );
  }
}
