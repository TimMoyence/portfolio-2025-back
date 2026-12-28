import type { EcranDeCoursBrut } from '../../../../src/modules/formations/domain/cours/stockage/CoursStocke';
import type { Cours } from '../../../../src/modules/formations/domain/contrats/cours';
import { lireCoursStocke } from '../../../../src/modules/formations/domain/cours/stockage/CoursStocke';
import {
  buildCorrectionDExemple,
  buildCoursDeBriques,
  buildEcranDeBrique,
  buildProprietesStockees,
} from './ecrans-stockes.factory';
import {
  FIGURE_DE_COURBE_VALIDE,
  PRESENTATIONS_VISUELLES_VALIDES,
} from './presentation-visuelle.factory';
import {
  buildNumeriqueStockee,
  buildOptionStockee,
  buildVoteStocke,
} from './questions-stockees.factory';
import { buildEcransStockesConformes } from './structure.factory';

const NOTE_DU_FORMATEUR = '• Relancer les binômes bloqués.';

export function corrigeSurPlaceV3(
  exercice: EcranDeCoursBrut,
  references: readonly string[] = [`${exercice.screenId.toLowerCase()}-q`],
): EcranDeCoursBrut {
  return {
    ...exercice,
    dureeMinutes: 12,
    notes: NOTE_DU_FORMATEUR,
    proprietes: {
      ...exercice.proprietes,
      correctionSurPlace: {
        explications: references.map((reference) => ({
          reference,
          texte: 'La réponse expliquée.',
        })),
      },
    },
  };
}

function ecranV2(
  screenId: string,
  renderer: string,
  dureeMinutes: number,
): EcranDeCoursBrut {
  return buildEcranDeBrique('fp-story', {
    screenId,
    titre: `Écran ${renderer}`,
    dureeMinutes,
    proprietes: {
      presentation: {
        version: 2,
        screenId,
        renderer,
        props: PRESENTATIONS_VISUELLES_VALIDES[renderer],
      },
    },
  });
}

export function buildReflexionV3(screenId: string): EcranDeCoursBrut {
  return ecranV2(screenId, 'reflection', 3);
}

export function buildLeconV3(screenId: string): EcranDeCoursBrut {
  return ecranV2(screenId, 'lesson', 5);
}

export function buildExerciceV3(screenId: string): EcranDeCoursBrut {
  return buildEcranDeBrique('questionnaire', {
    screenId,
    titre: 'Exercice',
    dureeMinutes: 8,
    notes: NOTE_DU_FORMATEUR,
    proprietes: {
      ...buildProprietesStockees('questionnaire'),
      questions: [buildNumeriqueStockee({ id: `${screenId.toLowerCase()}-q` })],
    },
  });
}

export function buildMiniSituationV3(screenId: string): EcranDeCoursBrut {
  return buildEcranDeBrique('fp-escape', {
    screenId,
    titre: 'Mini-situation',
    dureeMinutes: 10,
    notes: NOTE_DU_FORMATEUR,
  });
}

export const IDS_V3 = {
  reflexion: 'B2-02-A1-02-REFLEXION',
  lecon: 'B2-02-A1-03-LECON',
  exercice: 'B2-02-A1-04-EXERCICE',
  correction: 'B2-02-A1-05-CORRECTION',
  miniSituation: 'B2-02-A4-01-MINI-SITUATION',
  correctionFinale: 'B2-02-A4-02-CORRECTION',
} as const;

export function buildEcransV3Conformes(): EcranDeCoursBrut[] {
  const [ouverture, , , cloture] = buildEcransStockesConformes();
  return [
    ouverture,
    buildReflexionV3(IDS_V3.reflexion),
    buildLeconV3(IDS_V3.lecon),
    buildExerciceV3(IDS_V3.exercice),
    buildCorrectionDExemple(IDS_V3.exercice, IDS_V3.correction, {
      dureeMinutes: 4,
    }),
    buildMiniSituationV3(IDS_V3.miniSituation),
    buildCorrectionDExemple(IDS_V3.miniSituation, IDS_V3.correctionFinale, {
      dureeMinutes: 3,
    }),
    cloture,
  ];
}

export function buildCoursV3(
  ecrans: readonly EcranDeCoursBrut[] = buildEcransV3Conformes(),
): Cours {
  return lireCoursStocke(buildCoursDeBriques(ecrans, { gabarit: 'v3' }));
}

export function buildEcransSansMiniSituation(): EcranDeCoursBrut[] {
  return buildEcransV3Conformes().filter(
    (ecran) =>
      ecran.screenId !== IDS_V3.miniSituation &&
      ecran.screenId !== IDS_V3.correctionFinale,
  );
}

export function buildCoursB3(
  ecrans: readonly EcranDeCoursBrut[] = buildEcransSansMiniSituation(),
): Cours {
  return lireCoursStocke(buildCoursDeBriques(ecrans, { gabarit: 'b3' }));
}

export interface NotionV4 {
  readonly acte: number;
  readonly mots: number;
  readonly formule: string;
  readonly schema: boolean;
  readonly questionNotee: boolean;
  readonly distracteurs: readonly string[];
  readonly enonceDeLExemple: string;
  readonly raisonnement: string;
  readonly exercice: readonly [enonce: string, solution: number];
  readonly casNeuf: readonly [enonce: string, solution: number];
}

const NOTION_V4: NotionV4 = {
  acte: 2,
  mots: 60,
  formule: 'prix final = prix de départ × (1 + taux)',
  schema: true,
  questionNotee: false,
  distracteurs: ['On ajoute dix', 'On divise par dix'],
  enonceDeLExemple: 'Un prix de 200 € augmente de 10 %.',
  raisonnement: '200 × 1,1 = 220 €.',
  exercice: ['Un loyer de 640 € augmente de 5 %. Combien vaut-il ?', 672],
  casNeuf: ['Un abonnement de 90 € baisse de 10 %. Combien vaut-il ?', 81],
};

export function buildNotionV4(
  overrides: Partial<NotionV4> = {},
): EcranDeCoursBrut[] {
  const notion = { ...NOTION_V4, ...overrides };
  const id = (rang: number, temps: string): string =>
    `B2-08-A${notion.acte}-0${rang}-${temps}`;
  const [question, cours, exemple] = [
    id(1, 'QUESTION'),
    id(2, 'COURS'),
    id(3, 'EXEMPLE'),
  ];
  const calcul = (
    screenId: string,
    [enonce, solution]: NotionV4['exercice'],
  ): EcranDeCoursBrut =>
    buildEcranDeBrique('questionnaire', {
      screenId,
      proprietes: {
        ...buildProprietesStockees('questionnaire'),
        intitule: 'À vous',
        consigne: 'Répondez sans arrondir.',
        questions: [
          buildNumeriqueStockee({
            id: `${screenId.toLowerCase()}-q`,
            enonce,
            solution,
          }),
        ],
      },
    });
  return [
    buildEcranDeBrique('questionnaire', {
      screenId: question,
      proprietes: {
        ...buildProprietesStockees('questionnaire'),
        questions: [
          buildVoteStocke({
            id: `${question.toLowerCase()}-q`,
            noteCompte: notion.questionNotee,
            enonce: 'Comment applique-t-on une hausse ?',
            options: [
              buildOptionStockee('On multiplie', null),
              ...notion.distracteurs.map((libelle) =>
                buildOptionStockee(libelle, 'base-arrivee'),
              ),
            ],
          }),
        ],
      },
    }),
    buildEcranDeBrique('fp-story', {
      screenId: cours,
      diffusion: 'catalogue',
      proprietes: {
        presentation: {
          version: 2,
          screenId: cours,
          renderer: 'lesson',
          props: {
            title: 'La hausse',
            blocks: [
              {
                kind: 'definition',
                title: 'Règle',
                text: Array.from({ length: notion.mots - 1 }, () => 'mot').join(
                  ' ',
                ),
                formula: notion.formule,
              },
            ],
            ...(notion.schema ? { figure: FIGURE_DE_COURBE_VALIDE } : {}),
          },
        },
      },
    }),
    buildEcranDeBrique('fp-worked', {
      screenId: exemple,
      proprietes: {
        ...buildProprietesStockees('fp-worked'),
        exemple: {
          id: exemple.toLowerCase(),
          enonce: notion.enonceDeLExemple,
          etapes: [
            {
              id: 'calcul',
              intitule: 'Appliquer la hausse',
              raisonnement: notion.raisonnement,
              invite: 'Écrivez le produit.',
            },
          ],
        },
      },
    }),
    calcul(id(4, 'EXERCICE'), notion.exercice),
    calcul(id(5, 'CAS-NEUF'), notion.casNeuf),
  ];
}

export function buildExerciceAuChoix(
  screenId: string,
  bonne: string,
): EcranDeCoursBrut {
  return buildEcranDeBrique('questionnaire', {
    screenId,
    proprietes: {
      ...buildProprietesStockees('questionnaire'),
      questions: [
        buildVoteStocke({
          id: `${screenId.toLowerCase()}-q`,
          enonce: 'Combien vaut le montant final ?',
          options: [
            buildOptionStockee(bonne, null),
            buildOptionStockee('645 €', 'base-arrivee'),
            buildOptionStockee('32 €', 'base-inversee'),
          ],
        }),
      ],
    },
  });
}

export function buildCoursV4(
  ecrans: readonly EcranDeCoursBrut[] = buildNotionV4(),
  overrides: Parameters<typeof buildCoursDeBriques>[1] = {},
): Cours {
  return lireCoursStocke(
    buildCoursDeBriques(ecrans, { gabarit: 'v4', ...overrides }),
  );
}
