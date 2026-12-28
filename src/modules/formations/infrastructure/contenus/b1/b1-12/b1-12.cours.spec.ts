import {
  correlation,
  droiteDesMoindresCarres,
} from '../../../../../../../test/helpers/formations/cours/corrige/fonctions-de-cours';
import {
  attendreLesDonnees,
  attendreLesPiegesDesVotes,
} from '../../../../../../../test/helpers/formations/cours/corrige/cours-a-annale';
import { attendreLesRelances } from '../../../../../../../test/helpers/formations/cours/corrige/relances-de-cours';
import { enFrancais } from '../../../../../../../test/helpers/formations/cours/corrige/suites-de-cours';
import {
  proprietesV2,
  texteDeLEcran,
} from '../../../../../../../test/helpers/formations/cours/feuille-de-cours';
import * as fiche from '../../../../../../../test/helpers/formations/cours/fiche-de-cours';
import {
  attendreDesEgalitesJustes,
  attendreLesJugements,
} from '../../../../../../../test/helpers/formations/cours/relecture-des-reponses';
import { buildCoursDuContenu } from '../../../../../../../test/factories/formations/cours/contenus-de-cours.factory';
import {
  arrondi,
  auCentime,
} from '../../../../../../common/domain/nombres/arrondi';
import { questionsDuCours } from '../../../../domain/cours/structure/Cours';
import { COURS_B1_12 } from './b1-12.cours';

const RANGS = [1, 2, 3, 4, 5, 6];
const TAUX = [69.2, 73, 75.3, 77.9, 79.7, 81.7];
const [DEPART] = TAUX;
const ARRIVEE = TAUX[TAUX.length - 1];
const COEFFICIENT = ARRIVEE / DEPART;
const GLOBAL = 100 * (COEFFICIENT - 1);
const DROITE = droiteDesMoindresCarres(RANGS, TAUX);
const DROITE_INVERSEE = droiteDesMoindresCarres(TAUX, RANGS);

const MOYENNE_DES_TAUX_ANNUELS =
  TAUX.slice(1).reduce(
    (somme, taux, rang) => somme + 100 * (taux / TAUX[rang] - 1),
    0,
  ) / 5;

const auDixieme = (nombre: number): number => arrondi(nombre, 1);
const auMillieme = (nombre: number): number => arrondi(nombre, 3);
const tauxMoyen = (periodes: number): number =>
  100 * (COEFFICIENT ** (1 / periodes) - 1);
const apresHausses = (taux: number, annees: number): number =>
  ARRIVEE * (1 + taux) ** annees;
const surLaDroite = (x: number): number => 2.4 * x + 67.6;

function premierEntier(convient: (rang: number) => boolean): number {
  let rang = 0;
  while (!convient(rang)) {
    rang += 1;
  }
  return rang;
}

const RANG_DU_SEUIL = premierEntier((n) => apresHausses(0.025, n) >= 92);
const RANG_AU_DELA_DE_95 = premierEntier((x) => surLaDroite(x) > 95);

const SUJET = 'B1-12-A1-03-SUJET';
const ENONCE_COMMUN = [
  'Dans ce problème, on s’intéresse au taux d’équipement des ménages en connexion internet.',
  'Le tableau suivant, où xᵢ désigne le rang de l’année mesuré à partir de l’année 2010, donne le taux d’équipement en connexion internet yᵢ (en pourcentage) des ménages pour chaque année entre 2011 et 2016.',
  'Source : Insee',
  'Les parties A, B et C de cet exercice sont indépendantes',
];

const PARTIES = {
  'B1-12-A2-01-PARTIE-A': [
    '1. « Calculer le taux global d’évolution du taux d’équipement en connexion internet des ménages entre 2011 et 2016, exprimé en pourcentage et arrondi à 0,01 %. »',
    '2. « Calculer le taux moyen annuel d’évolution du taux d’équipement en connexion internet des ménages entre 2011 et 2016, exprimé en pourcentage et arrondi à 0,01 %. »',
    '3. « En supposant que le taux d’équipement en connexion internet des ménages augmente annuellement de 3,4 % depuis 2016, quel devrait être ce taux d’équipement, exprimé en pourcentage et arrondi à 0,1 %, en 2020 ? »',
  ],
  'B1-12-A2-02-PARTIE-B': [
    'On suppose que le taux d’équipement en connexion internet des ménages augmente chaque année de 2,5 % à partir de 2016 après avoir constaté cette augmentation entre 2015 et 2016.',
    'On note uₙ le taux d’équipement en connexion internet des ménages pour l’année 2016 + n. Ainsi u₀ = 81,7.',
    '1. « Calculer u₁ arrondi à 0,1 près. Interpréter ce résultat. »',
    '2. « Quelle est la nature de la suite (uₙ) ? Justifier la réponse et préciser sa raison. »',
    '3. « Donner, pour tout entier naturel n non nul, uₙ en fonction de n. »',
    '4. « Déterminer le taux d’équipement en connexion internet des ménages en 2020, arrondi à 0,1 près. »',
  ],
  'B1-12-A2-03-PARTIE-B-ALGORITHME': [
    'On considère l’algorithme ci-dessous.',
    'N ← 2016\\nU ← 81,7\\nTant que U < 92\\nN ← N + 1\\nU ← 1,025 × U\\nFin tant que',
    '5. « Quelle est la valeur de N affichée à la sortie de cet algorithme ? Que représente cette valeur ? »',
  ],
  'B1-12-A2-04-PARTIE-C': [
    'À partir des données du tableau fourni au début de l’énoncé :',
    '1. « Donner, sans justifier, le coefficient de corrélation linéaire r de la série statistique (xᵢ ; yᵢ). Arrondir à 0,001 près. Expliquer pourquoi le résultat obtenu permet d’envisager un ajustement affine. »',
    '2. « Donner, sans justifier, l’équation de la droite de régression de y en x par la méthode des moindres carrés sous la forme y = ax + b, où a et b sont à arrondir à 0,01 près. »',
  ],
  'B1-12-A2-05-PARTIE-C-PREVISION': [
    '« On décide d’ajuster ce nuage de points par la droite D d’équation y = 2,4x + 67,6. »',
    '3. a. « À l’aide de ce modèle, calculer une estimation du taux d’équipement en connexion internet des ménages en 2020. »',
    '3. b. « Selon ce modèle, en quelle année, pour la première fois, le taux d’équipement en connexion internet des ménages dépassera-t-il 95 % ? »',
  ],
  'B1-12-A2-06-PARTIE-D': [
    '« Ces trois modèles peuvent-ils convenir ? Justifier la réponse. »',
  ],
} as const;

const EPREUVE = Object.keys(PARTIES);
const PREMIERE_LECON = 'B1-12-A3-01-LECON-EVOLUTIONS';
const rangDe = (id: string): number =>
  COURS_B1_12.ecrans.findIndex(({ screenId }) => screenId === id);

describe('B112-1 · l’épreuve blanche se recalcule', () => {
  const cours = buildCoursDuContenu(COURS_B1_12);
  const questions = questionsDuCours(cours);

  fiche.decrireUnCoursPubliable(cours, {
    ecrans: 26,
    minutes: 121,
    gabarit: 'epreuve',
  });

  it.each(Object.entries(PARTIES))(
    'reprend à %s l’énoncé officiel mot pour mot',
    (screenId, phrases) => {
      const texte = texteDeLEcran(COURS_B1_12, screenId);

      phrases.forEach((phrase) => expect(texte).toContain(phrase));
    },
  );

  it('sert le tableau du sujet une seule fois, joint à chaque partie', () => {
    const { columns, rows } = proprietesV2(COURS_B1_12, SUJET) as {
      readonly columns: readonly { readonly key: string }[];
      readonly rows: readonly Readonly<Record<string, string>>[];
    };
    const [rangs, taux] = rows.map((ligne) =>
      columns.slice(1).map(({ key }) => Number(ligne[key].replace(',', '.'))),
    );

    expect(rangs).toEqual(RANGS);
    expect(taux).toEqual(TAUX);
    expect(columns.slice(1).map(({ key }) => Number(key))).toEqual(
      RANGS.map((rang) => 2010 + rang),
    );
    ENONCE_COMMUN.forEach((phrase) =>
      expect(texteDeLEcran(COURS_B1_12, SUJET)).toContain(phrase),
    );
    EPREUVE.forEach((id) =>
      expect(
        COURS_B1_12.ecrans.find(({ screenId }) => screenId === id)?.proprietes,
      ).toMatchObject({ renvoi: SUJET }),
    );
  });

  it('enchaîne les quatre parties, sans leçon avant la dernière, et finit par la fiche mémo', () => {
    const rangs = EPREUVE.map(rangDe);

    expect(rangs).toEqual(rangs.map((_, rang) => rangs[0] + rang));
    expect(rangDe(PREMIERE_LECON)).toBe((rangs.at(-1) ?? 0) + 1);
    expect(COURS_B1_12.ecrans.at(-1)?.screenId).toBe('B1-12-A4-02-FICHE-MEMO');
  });

  it('corrige chaque question et mène chaque erreur à une leçon placée après l’épreuve', () => {
    const explications = new Set(
      cours.ecrans.flatMap(
        ({ correctionSurPlace }) =>
          correctionSurPlace?.explications.map(({ reference }) => reference) ??
          [],
      ),
    );
    const confusions = [
      ...JSON.stringify(COURS_B1_12.ecrans).matchAll(/"confusion":"([^"]+)"/gu),
    ].map(([, confusion]) => confusion);
    const lecons = Object.entries(COURS_B1_12.remediations ?? {});

    expect(questions.map(({ id }) => id)).toEqual([...explications]);
    expect(new Set(lecons.map(([confusion]) => confusion))).toEqual(
      new Set(confusions),
    );
    lecons.forEach(([, ecran]) =>
      expect(rangDe(ecran ?? '')).toBeGreaterThanOrEqual(
        rangDe(PREMIERE_LECON),
      ),
    );
  });

  it('explique chaque confusion dans la leçon où elle renvoie', () => {
    expect(COURS_B1_12.remediations).toMatchObject({
      'rang-confondu-avec-annee': 'B1-12-A3-04-LECON-MODELES',
    });
    attendreLesDonnees(COURS_B1_12, {
      'B1-12-A3-04-LECON-MODELES': 'x est un rang, pas une année',
      'B1-12-A3-03-LECON-AJUSTEMENT':
        'pas de combien y augmente | de combien y augmente quand x augmente de 1',
      'B1-12-A2-03-PARTIE-B-ALGORITHME': 'N part de 2016',
    });
  });

  it('ne donne le rang 0 qu’à l’année 2010 du tableau', () => {
    const texte = JSON.stringify(COURS_B1_12);

    expect(texte).toContain('2010 a le rang 0');
    expect(texte).not.toContain('année de départ a le rang 0');
  });

  it('signale les questions ajoutées au sujet', () => {
    ['Rappel ajouté par le cours', 'Question ajoutée par le cours'].forEach(
      (ajout) =>
        expect(texteDeLEcran(COURS_B1_12, 'B1-12-A2-06-PARTIE-D')).toContain(
          ajout,
        ),
    );
    EPREUVE.forEach((screenId) =>
      expect(texteDeLEcran(COURS_B1_12, screenId)).toContain(
        'les phrases entre guillemets sont celles du sujet',
      ),
    );
  });

  it('juge chaque vote et recalcule ses mauvaises réponses', () => {
    fiche.attendreDeuxPiegesParVote(fiche.votesDuContenu(COURS_B1_12));
    attendreLesJugements(COURS_B1_12, {
      'b1-12-b-sens-u1': 'Le taux d’équipement estimé pour 2017',
      'b1-12-b-nature': 'Géométrique, de raison 1,025',
      'b1-12-b-formule': 'uₙ = 81,7 × 1,025ⁿ',
      'b1-12-b-sens-n': 'La première année où le taux atteint 92 %',
      'b1-12-c-ajustement': 'Les points sont presque alignés',
      'b1-12-d-conclusion': 'Non, aucun à long terme',
    });
    attendreLesPiegesDesVotes(COURS_B1_12, {
      'b1-12-b-nature': [
        'Arithmétique, de raison 2,5',
        'Géométrique, de raison 0,025',
      ],
      'b1-12-b-formule': ['uₙ = 81,7 + 2,5n', 'uₙ = 81,7 × 0,025ⁿ'],
    });
  });

  it('recalcule chaque réponse numérique et ses pièges depuis le tableau', () => {
    fiche.attendreLesNumeriques(cours, {
      'b1-12-a-global': [
        GLOBAL,
        ARRIVEE - DEPART,
        (100 * (ARRIVEE - DEPART)) / ARRIVEE,
      ].map(auCentime),
      'b1-12-a-moyen': [tauxMoyen(5), GLOBAL / 5, tauxMoyen(6)].map(auCentime),
      'b1-12-a-2020': [
        apresHausses(0.034, 4),
        ARRIVEE * (1 + 4 * 0.034),
        apresHausses(0.034, 5),
      ].map(auDixieme),
      'b1-12-b-u1': [
        apresHausses(0.025, 1),
        ARRIVEE + 2.5,
        apresHausses(0.25, 1),
      ].map(auDixieme),
      'b1-12-b-2020': [
        apresHausses(0.025, 4),
        ARRIVEE * (1 + 4 * 0.025),
        apresHausses(0.025, 5),
      ].map(auDixieme),
      'b1-12-b-sortie': [
        2016 + RANG_DU_SEUIL,
        2016 + RANG_DU_SEUIL - 1,
        RANG_DU_SEUIL,
      ],
      'b1-12-c-correlation': [
        correlation(RANGS, TAUX),
        DROITE.pente,
        DROITE.ordonnee,
      ].map(auMillieme),
      'b1-12-c-a': [DROITE.pente, DROITE.ordonnee, DROITE_INVERSEE.pente].map(
        auCentime,
      ),
      'b1-12-c-b': [
        DROITE.ordonnee,
        DROITE.pente,
        DROITE_INVERSEE.ordonnee,
      ].map(auCentime),
      'b1-12-c-2020': [10, 4, 2020].map(surLaDroite).map(auDixieme),
      'b1-12-c-annee': [
        2010 + RANG_AU_DELA_DE_95,
        2010 + RANG_AU_DELA_DE_95 - 1,
        RANG_AU_DELA_DE_95,
      ],
      'b1-12-d-2025': [15, 9, 2025].map(surLaDroite).map(auDixieme),
    });
  });

  it('dit juste que chaque modèle finit par dépasser 100 %', () => {
    const texte = texteDeLEcran(COURS_B1_12, 'B1-12-A2-06-PARTIE-D');
    const premier = premierEntier((n) => apresHausses(0.034, n) > 100);
    const deuxieme = premierEntier((n) => apresHausses(0.025, n) > 100);
    const troisieme = premierEntier((x) => surLaDroite(x) > 100);

    expect(texte).toContain(
      `le premier modèle dépasse 100 % en ${2016 + premier}, le deuxième en ${2016 + deuxieme}, le troisième en ${2010 + troisieme}`,
    );
  });

  it('relance chaque erreur de seuil ou de rang sur ce qu’elle confond', () => {
    attendreLesRelances(COURS_B1_12, [
      ['b1-12-b-sortie', '2020', 'À la sortie, U vaut 92 ou plus'],
      ['b1-12-c-annee', '2021', 'dépasse-t-il déjà 95 %'],
      ['b1-12-c-2020', '77.2', 'que désigne x'],
      ['b1-12-d-2025', '89.2', 'Quel est le rang de 2025'],
      ['b1-12-a-moyen', '2.81', 'Combien de passages'],
      ['b1-12-a-2020', '96.6', 'Combien de passages'],
      ['b1-12-b-u1', '102.1', '0,25 ou 0,025'],
      [
        'b1-12-c-ajustement',
        'Les taux augmentent chaque année',
        'Que dit r sur l’alignement',
      ],
      ['b1-12-b-2020', '92.4', 'Combien d’années séparent 2016 et 2020'],
      ['b1-12-c-correlation', '67.613', 'donne r'],
    ]);
  });

  it('recalcule les corrections que les égalités ne lisent pas, et chaque égalité écrite', () => {
    const texte = JSON.stringify(COURS_B1_12.ecrans);

    [
      `≈ ${enFrancais(COEFFICIENT, 4)}`,
      `r ≈ ${enFrancais(correlation(RANGS, TAUX), 3)}`,
      `a ≈ ${enFrancais(DROITE.pente, 3)}`,
      `b ≈ ${enFrancais(DROITE.ordonnee, 3)}`,
      `x > ${enFrancais((95 - 67.6) / 2.4, 2)}`,
      `u₅ ≈ ${enFrancais(apresHausses(0.025, 5), 1)}`,
    ].forEach((calcul) => expect(texte).toContain(calcul));
    attendreDesEgalitesJustes(COURS_B1_12);
    expect(texte).toContain(
      `la moyenne simple des cinq taux annuels donne aussi ${enFrancais(MOYENNE_DES_TAUX_ANNUELS, 2)} %`,
    );
  });
});
