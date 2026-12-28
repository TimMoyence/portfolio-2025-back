import type { Response } from 'supertest';
import type { Cours } from '../../../src/modules/formations/domain/contrats/cours';
import type { ValeurProduction } from '../../../src/modules/formations/domain/contrats/resultats';
import { ouvrirTirages } from '../../../src/modules/formations/domain/cours/tirage/OuvertureTirages';
import type { AnswerValue } from '../../../src/modules/formations/domain/notation/GradingCore';
import { tireurSequentiel } from '../../factories/formations/cours/cours.factory';
import { attendreRefus } from '../../helpers/formations/seance/formations-banc-seance';
import {
  CALCUL,
  CALCUL_DE_LA_FEUILLE,
  COURS_DU_POSTE,
  FEUILLE,
  FEUILLE_FAUSSE,
  FEUILLE_JUSTE,
  LECON,
  NOMBRE,
  PART,
} from '../../helpers/formations/seance/poste-etudiant';
import { posteEnSeance } from '../../helpers/formations/seance/poste-http';

const [PREMIER, ...SUITE] = COURS_DU_POSTE.ecrans;
const EPREUVE: Cours = {
  ...COURS_DU_POSTE,
  gabarit: 'epreuve',
  ecrans: [PREMIER, ...SUITE.filter(({ brique }) => brique !== 'fp-escape')],
};
const BAREME = ouvrirTirages(EPREUVE, tireurSequentiel());

const RETENUE = {
  correcte: null,
  libelleConfusion: null,
  calcul: null,
  bonneReponse: null,
  lecon: null,
};

interface CasDEpreuve {
  readonly ecranId: string;
  readonly questionId: string;
  readonly juste: AnswerValue | ValeurProduction;
  readonly fausse: AnswerValue | ValeurProduction;
  readonly calcul: string;
}

const CAS: readonly (readonly [string, CasDEpreuve])[] = [
  [
    'un choix',
    {
      ecranId: 'E-QUESTIONS',
      questionId: PART,
      juste: 'vingt',
      fausse: 'quarante',
      calcul: CALCUL,
    },
  ],
  [
    'un nombre',
    {
      ecranId: 'E-QUESTIONS',
      questionId: NOMBRE,
      juste: 20,
      fausse: 500,
      calcul: CALCUL,
    },
  ],
  [
    'une feuille de calcul',
    {
      ecranId: 'E-FEUILLE',
      questionId: FEUILLE,
      juste: FEUILLE_JUSTE,
      fausse: FEUILLE_FAUSSE,
      calcul: CALCUL_DE_LA_FEUILLE,
    },
  ],
];

describe.each(CAS)('B112-1 · rien avant la fin, pour %s', (_nature, cas) => {
  const poste = posteEnSeance({
    cours: EPREUVE,
    bareme: BAREME,
    question: { id: cas.questionId, ecranId: cas.ecranId },
  });
  const envoyer = (valeur: AnswerValue | ValeurProduction) =>
    typeof valeur === 'object'
      ? poste.produire(valeur)
      : poste.repondre(valeur);

  const vuParLEtudiant = async (valeur: AnswerValue | ValeurProduction) => {
    poste.repartirDeZero();
    const envoi = await envoyer(valeur).expect(201);
    const etat = await poste.relire().expect(200);
    const bilan = await poste.bilan().expect(200);
    const [relue] = (etat.body as { reponses: Record<string, unknown>[] })
      .reponses;
    return {
      envoi: corps(envoi),
      relue: { ...relue, valeur: null },
      bilan: corps(bilan),
    };
  };

  it('rend la même chose à une réponse juste et à une fausse, sans verdict', async () => {
    const juste = await vuParLEtudiant(cas.juste);
    const fausse = await vuParLEtudiant(cas.fausse);

    expect(fausse).toEqual(juste);
    expect(fausse.envoi).toMatchObject(RETENUE);
    expect(fausse.relue).toMatchObject({
      ...RETENUE,
      score: null,
      details: null,
      indice: null,
      secondEssai: null,
      secondEssaiOuvert: false,
    });
  });

  it('annonce « Correction à venir » au bilan, à l’écran comme dans le PDF', async () => {
    await envoyer(cas.fausse).expect(201);

    const { body } = await poste.bilan().expect(200);
    expect(body).toMatchObject({
      acquis: [],
      aRevoir: [],
      aVenir: [
        {
          questionId: cas.questionId,
          mention: 'Correction à venir',
          aReprendre: false,
          calcul: null,
          bonneReponse: null,
          lecon: null,
        },
      ],
    });
    await poste.bilanEnPdf().expect(200).expect('content-type', /pdf/u);
    expect(poste.bilanImprime()).toEqual(body);
  });

  it.each([
    ['révélé', () => poste.piloter({ revele: true })],
    [
      'de la séance terminée',
      () => poste.changerLaSeance({ etat: 'terminee' }),
    ],
  ])(
    'rend la correction et la leçon une fois l’écran %s',
    async (_cas, ouvrir) => {
      await envoyer(cas.fausse).expect(201);
      ouvrir();

      const { body } = await poste.relire().expect(200);
      expect((body as { reponses: unknown[] }).reponses).toEqual([
        expect.objectContaining({
          correcte: false,
          calcul: cas.calcul,
          lecon: LECON,
          secondEssaiOuvert: false,
        }),
      ]);
    },
  );
});

describe('B112-1 · l’épreuve ne se reprend pas', () => {
  const poste = posteEnSeance({
    cours: EPREUVE,
    bareme: BAREME,
    question: { id: NOMBRE, ecranId: 'E-QUESTIONS' },
  });

  it.each([
    ['juste', 20],
    ['fausse', 500],
  ])(
    'refuse le second essai pendant l’épreuve, première %s',
    async (_cas, valeur) => {
      await poste.repondre(valeur).expect(201);

      attendreRefus(await poste.reprendre(20), 409, 'VERDICT_RETENU');
    },
  );

  it('refuse le second essai après la correction, puis après la séance', async () => {
    await poste.repondre(500).expect(201);

    poste.piloter({ revele: true });
    attendreRefus(await poste.reprendre(20), 409, 'PHASE_FERMEE');
    poste.changerLaSeance({ etat: 'terminee' });
    attendreRefus(await poste.reprendre(20), 409, 'SEANCE_TERMINEE');
  });
});

function corps(reponse: Response): unknown {
  return reponse.body as unknown;
}
