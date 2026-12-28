import { buildCorrigeFeuille } from '../../../../../../../test/factories/formations/cours/corriges.factory';
import {
  buildEcranDeBrique,
  buildProprietesDeFeuille,
} from '../../../../../../../test/factories/formations/cours/ecrans-stockes.factory';
import {
  buildCoursV3,
  buildCoursV4,
  buildExerciceAuChoix,
  buildLeconV3,
  buildNotionV4,
  buildReflexionV3,
  type NotionV4,
} from '../../../../../../../test/factories/formations/cours/gabarit-v3.factory';
import type { Cours } from '../../../contrats/cours';
import { verifierStructure } from '../StructureCours';

const manquements = (cours: Cours) =>
  verifierStructure(cours)
    .filter(({ regle }) => regle === 'gabarit-notions')
    .map(({ ecran, raison }) => ({ ecran, raison }));

const pourUneNotion = (overrides: Partial<NotionV4> = {}) =>
  manquements(buildCoursV4(buildNotionV4(overrides)));

const actes = (...numeros: number[]) =>
  numeros.flatMap((acte) => buildNotionV4({ acte }));

type EcranDeNotion = ReturnType<typeof buildNotionV4>[number];

const COURS = 'B2-08-A2-02-COURS';
const EXEMPLE = 'B2-08-A2-03-EXEMPLE';
const EXERCICE = 'B2-08-A2-04-EXERCICE';
const CAS_NEUF = 'B2-08-A2-05-CAS-NEUF';

const avecEcrans = (
  remplacants: readonly EcranDeNotion[],
  overrides: Partial<NotionV4> = {},
) =>
  manquements(
    buildCoursV4(
      buildNotionV4(overrides).map(
        (ecran) =>
          remplacants.find(({ screenId }) => screenId === ecran.screenId) ??
          ecran,
      ),
    ),
  );

const imageGeneree = (nombres?: string[]) => ({
  id: 'M1',
  chemins: ['/assets/cours/b2-08/v1/potager.webp'],
  pageSource: null,
  auteur: 'Asili Design',
  date: '2026',
  licence: 'CC BY-SA 4.0',
  attribution: 'Le potager · Asili Design, 2026',
  ...(nombres === undefined ? {} : { nombres }),
});

describe('FOR-1 · la forme d’un cours', () => {
  it('accepte une notion dans l’ordre question, cours, exemple, exercice, cas neuf, et jusqu’à trois notions', () => {
    expect(pourUneNotion()).toEqual([]);
    expect(manquements(buildCoursV4(actes(2, 3, 4)))).toEqual([]);
  });

  it('refuse quatre notions, ou aucune', () => {
    expect(manquements(buildCoursV4(actes(1, 2, 3, 4)))).toEqual([
      {
        ecran: null,
        raison: 'un cours porte une à trois notions : celui-ci en porte 4.',
      },
    ]);
    expect(
      manquements(
        buildCoursV4(
          buildNotionV4()
            .slice(0, 0)
            .concat(
              buildNotionV4()
                .map((ecran) => ({ ...ecran, screenId: `${ecran.screenId}-X` }))
                .slice(0, 1),
            ),
        ),
      ),
    ).toEqual([
      {
        ecran: null,
        raison: 'un cours porte une à trois notions : celui-ci en porte 0.',
      },
    ]);
  });

  it('refuse un cours placé avant sa question, en nommant la notion', () => {
    const [question, cours, ...suite] = buildNotionV4();

    expect(manquements(buildCoursV4([cours, question, ...suite]))).toEqual([
      {
        ecran: cours.screenId,
        raison:
          'la notion « B2-08-A2 » enchaîne question, cours, exemple, exercice et cas neuf, une fois chacun et dans cet ordre : on lit cours, question, exemple, exercice, cas neuf.',
      },
    ]);
  });

  it('refuse une notion sans cas neuf', () => {
    expect(manquements(buildCoursV4(buildNotionV4().slice(0, 4)))).toEqual([
      {
        ecran: 'B2-08-A2-01-QUESTION',
        raison:
          'la notion « B2-08-A2 » enchaîne question, cours, exemple, exercice et cas neuf, une fois chacun et dans cet ordre : on lit question, cours, exemple, exercice.',
      },
    ]);
  });

  it('refuse une question notée avant le cours', () => {
    expect(pourUneNotion({ questionNotee: true })).toEqual([
      {
        ecran: 'B2-08-A2-01-QUESTION',
        raison: 'la question qui ouvre une notion ne compte pas dans la note.',
      },
    ]);
  });

  it('accepte une page de 60 mots hors formules et refuse 61 mots', () => {
    expect(
      pourUneNotion({ mots: 60, formule: 'une formule avec beaucoup de mots' }),
    ).toEqual([]);
    expect(pourUneNotion({ mots: 61 })).toEqual([
      {
        ecran: 'B2-08-A2-02-COURS',
        raison:
          'une page de cours tient en 60 mots hors formules : celle-ci en compte 61.',
      },
    ]);
  });

  it('refuse une page de cours sans schéma', () => {
    expect(pourUneNotion({ schema: false })).toEqual([
      {
        ecran: 'B2-08-A2-02-COURS',
        raison:
          'la notion « B2-08-A2 » n’a aucun schéma, ni sur sa page de cours ni sur un écran avant son exemple.',
      },
    ]);
  });

  it('accepte deux distracteurs et en refuse un seul', () => {
    expect(
      pourUneNotion({ distracteurs: ['On ajoute dix', 'On divise'] }),
    ).toEqual([]);
    expect(pourUneNotion({ distracteurs: ['On ajoute dix'] })).toEqual([
      {
        ecran: 'B2-08-A2-01-QUESTION',
        raison:
          'la question « b2-08-a2-01-question-q » propose un seul distracteur : il en faut deux au moins.',
      },
    ]);
  });

  it('accepte un cas neuf qui partage un taux, refuse un résultat ou un jeu de données repris', () => {
    expect(
      pourUneNotion({ casNeuf: ['Un abonnement de 90 € baisse de 10 %.', 81] }),
    ).toEqual([]);
    expect(
      pourUneNotion({ casNeuf: ['Un vélo de 275 € baisse de 20 %.', 220] }),
    ).toEqual([
      {
        ecran: 'B2-08-A2-05-CAS-NEUF',
        raison:
          'la question « b2-08-a2-05-cas-neuf-q » demande 220, un résultat déjà écrit ou déjà demandé dans sa notion.',
      },
    ]);
    expect(
      pourUneNotion({ casNeuf: ['Un prix de 200 € baisse de 10 %.', 180] }),
    ).toEqual([
      {
        ecran: 'B2-08-A2-05-CAS-NEUF',
        raison:
          'le cas neuf reprend le jeu de données de « B2-08-A2-03-EXEMPLE ».',
      },
    ]);
  });

  it('refuse de redemander un résultat écrit, jamais un nombre isolé de l’énoncé', () => {
    expect(
      pourUneNotion({ exercice: ['Un loyer de 209 € prend 5 %.', 220] }),
    ).toEqual([
      {
        ecran: 'B2-08-A2-04-EXERCICE',
        raison:
          'la question « b2-08-a2-04-exercice-q » demande 220, un résultat déjà écrit ou déjà demandé dans sa notion.',
      },
    ]);
    expect(
      pourUneNotion({ exercice: ['Un loyer de 160 € prend 25 %.', 200] }),
    ).toEqual([]);
  });

  it('refuse une question à choix dont la bonne réponse vient d’être écrite', () => {
    const [question, cours, exemple, , casNeuf] = buildNotionV4();
    const exerciceAuChoix = (bonne: string) =>
      manquements(
        buildCoursV4([
          question,
          cours,
          exemple,
          buildExerciceAuChoix('B2-08-A2-04-EXERCICE', bonne),
          casNeuf,
        ]),
      );

    expect(exerciceAuChoix('672 €')).toEqual([]);
    expect(exerciceAuChoix('220 €')).toEqual([
      {
        ecran: 'B2-08-A2-04-EXERCICE',
        raison:
          'la question « b2-08-a2-04-exercice-q » demande 220 €, un résultat déjà écrit ou déjà demandé dans sa notion.',
      },
    ]);
  });

  it('refuse un résultat repris, quel que soit le type de la question qui l’a donné', () => {
    expect(
      avecEcrans([buildExerciceAuChoix(EXERCICE, '672 €')], {
        casNeuf: ['Un abonnement de 700 € baisse de 4 %.', 672],
      }).map(({ ecran }) => ecran),
    ).toEqual([CAS_NEUF]);
    expect(
      avecEcrans([buildExerciceAuChoix(CAS_NEUF, '672 €')]).map(
        ({ ecran }) => ecran,
      ),
    ).toEqual([CAS_NEUF]);
  });

  it.each(['90 × 0,9 = 81 €', '95 € − 14 € = 81 €', '90 % de 90 € = 81 €'])(
    'refuse un résultat écrit dans l’énoncé d’un exercice précédent : « %s »',
    (calcul) => {
      expect(
        pourUneNotion({
          exercice: [`Sachant que ${calcul}, que vaut 640 × 1,05 ?`, 672],
        }).map(({ ecran }) => ecran),
      ).toEqual([CAS_NEUF]);
    },
  );

  it.each([
    '200 × 1,1 donne 220 €.',
    'Le prix final est de 220 €.',
    'Le prix vaut environ 220 €.',
    'On trouve 200 × 1,1, soit 220 €.',
  ])('refuse un résultat annoncé par « %s »', (raisonnement) => {
    expect(
      pourUneNotion({
        raisonnement,
        exercice: ['Un loyer de 209 € prend 5 %.', 220],
      }).map(({ ecran }) => ecran),
    ).toEqual([EXERCICE]);
  });

  it('refuse un choix qui redit un résultat sous une autre écriture', () => {
    expect(
      avecEcrans([buildExerciceAuChoix(EXERCICE, 'q = 12 dizaines')], {
        raisonnement: 'En q = 12 : les deux coûts se croisent.',
      }).map(({ ecran }) => ecran),
    ).toEqual([EXERCICE]);
  });

  it.each([
    ['f′(x) = 2x e^(x²).', '2x e^(x²)'],
    ['f′(x) = 2x e^(x²).', 'f′(x) = 2x e^(x²)'],
    ['200 × 1,1 = 220 €.', 'Environ 220 €'],
    ['On obtient p = 60.', 'p = 3 ÷ 0,05 = 60'],
  ])('refuse, après « %s », le choix « %s »', (raisonnement, bonne) => {
    expect(
      avecEcrans([buildExerciceAuChoix(EXERCICE, bonne)], { raisonnement }).map(
        ({ ecran }) => ecran,
      ),
    ).toEqual([EXERCICE]);
  });

  it('accepte un choix à deux solutions dont une seule valeur a été écrite', () => {
    expect(
      avecEcrans([buildExerciceAuChoix(EXERCICE, 'x = 2 ou x = 5')], {
        raisonnement: '3 + 2 = 5.',
      }),
    ).toEqual([]);
  });

  it('accepte une formule plus longue que celle déjà écrite', () => {
    expect(
      avecEcrans([buildExerciceAuChoix(EXERCICE, '2x e^(x²)')], {
        raisonnement: 'f′(x) = 2x e^(x²) + 3.',
      }),
    ).toEqual([]);
  });

  it('accepte un coefficient à quatre chiffres, jamais lu comme son premier chiffre', () => {
    expect(
      pourUneNotion({
        raisonnement: 'N(t) = 3 000 / (1 + 29t), puis R(p) = 3 500e^(−p).',
        exercice: ['Un loyer de 2 € prend 50 %.', 3],
      }),
    ).toEqual([]);
  });

  it.each([
    'Le prix est de 200 €. Il augmente de 10 %.',
    'Un prix p = 200 € augmente de 10 %.',
    'Trouver le mois où L(t) = 200.',
    'Résoudre 29e^(−0,5t) = 200.',
  ])('accepte de redonner une donnée posée par « %s »', (enonceDeLExemple) => {
    expect(
      pourUneNotion({
        enonceDeLExemple,
        exercice: ['Un loyer de 160 € prend 25 %.', 200],
      }),
    ).toEqual([]);
  });

  it('refuse une page de cours qui n’est pas une leçon, un exemple qui n’est pas guidé', () => {
    expect(avecEcrans([buildReflexionV3(COURS)])).toContainEqual({
      ecran: COURS,
      raison: 'la page de cours d’une notion est une leçon.',
    });
    expect(
      avecEcrans([buildEcranDeBrique('fp-plot', { screenId: EXEMPLE })]),
    ).toContainEqual({
      ecran: EXEMPLE,
      raison: 'l’exemple d’une notion est guidé, étape par étape.',
    });
  });

  it('refuse une feuille dont une cellule attendue est déjà écrite, à la précision écrite', () => {
    const feuille = buildEcranDeBrique('fp-sheet', {
      screenId: EXERCICE,
      proprietes: buildProprietesDeFeuille(buildCorrigeFeuille()),
    });

    expect(avecEcrans([feuille])).toEqual([]);
    expect(
      avecEcrans([feuille], { raisonnement: 'Le taux vaut −0,178.' }).map(
        ({ ecran }) => ecran,
      ),
    ).toEqual([EXERCICE]);
  });

  it('accepte un coefficient, un préfixe, un mauvais choix et un taux seul partagé', () => {
    expect(
      pourUneNotion({
        raisonnement: 'f(x) = 3x + 1, puis g(x) = 3 × x.',
        exercice: ['Un loyer de 2 € prend 50 %.', 3],
      }),
    ).toEqual([]);
    expect(avecEcrans([buildExerciceAuChoix(EXERCICE, '22')])).toEqual([]);
    expect(
      avecEcrans([buildExerciceAuChoix(EXERCICE, '672 €')], {
        casNeuf: ['Un abonnement de 860 € baisse de 25 %.', 645],
      }),
    ).toEqual([]);
    expect(
      pourUneNotion({ casNeuf: ['Le prix du dossier baisse de 10 %.', 81] }),
    ).toEqual([]);
  });

  it('refuse le jeu de données de l’exemple auquel on ajoute un nombre', () => {
    expect(
      pourUneNotion({
        casNeuf: ['En 2026, un prix de 200 € baisse de 10 %.', 180],
      }),
    ).toEqual([
      {
        ecran: CAS_NEUF,
        raison:
          'le cas neuf reprend le jeu de données de « B2-08-A2-03-EXEMPLE ».',
      },
    ]);
  });

  it('compte comme notion tout acte qui porte une leçon et une question notée, même sous d’autres noms', () => {
    const cachee = buildNotionV4({ acte: 5 }).map((ecran, rang) => {
      const screenId = `B2-08-A5-0${rang + 1}-LIBRE`;
      return rang === 1 ? buildLeconV3(screenId) : { ...ecran, screenId };
    });

    expect(manquements(buildCoursV4([...actes(2, 3, 4), ...cachee]))).toEqual([
      {
        ecran: null,
        raison: 'un cours porte une à trois notions : celui-ci en porte 4.',
      },
    ]);
  });

  it.each(['B2-08-A2-02-COURS-SUITE', 'B2-08-A2-00-TRACE'])(
    'refuse une seconde leçon, « %s »',
    (screenId) => {
      expect(
        manquements(buildCoursV4([buildLeconV3(screenId), ...buildNotionV4()])),
      ).toEqual([
        {
          ecran: screenId,
          raison:
            'la notion « B2-08-A2 » tient sur une seule page de cours, après sa question.',
        },
      ]);
    },
  );

  it('refuse un cas neuf qui ne pose aucune question', () => {
    expect(avecEcrans([buildReflexionV3(CAS_NEUF)])).toEqual([
      { ecran: CAS_NEUF, raison: 'un cas neuf pose au moins une question.' },
    ]);
  });

  it('refuse une image générée qui déclare un nombre, ou qui n’en dit rien', () => {
    const avecImage = (nombres?: string[]) =>
      manquements(
        buildCoursV4(buildNotionV4(), { medias: [imageGeneree(nombres)] }),
      );

    expect(avecImage([])).toEqual([]);
    expect(avecImage(['50'])).toEqual([
      {
        ecran: null,
        raison:
          'l’image générée « /assets/cours/b2-08/v1/potager.webp » porte des nombres (50) : un nombre se dessine en code.',
      },
    ]);
    expect(avecImage()).toEqual([
      {
        ecran: null,
        raison:
          'l’image générée « /assets/cours/b2-08/v1/potager.webp » ne déclare pas ses nombres : la liste, vide, est obligatoire.',
      },
    ]);
  });

  it('ne contrôle jamais un cours déjà donné, resté sur l’ancien gabarit', () => {
    expect(manquements(buildCoursV3())).toEqual([]);
    expect(
      manquements(buildCoursV4(actes(1, 2, 3, 4), { gabarit: 'v3' })),
    ).toEqual([]);
  });
});
