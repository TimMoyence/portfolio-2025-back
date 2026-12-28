import { buildCoursDuContenu } from '../../../../../../../test/factories/formations/cours/contenus-de-cours.factory';
import {
  executerAlgorithme,
  textesAvecAlgorithme,
} from '../../../../../../../test/helpers/formations/cours/corrige/algorithme-de-cours';
import {
  attendreUnExerciceDApres,
  decrireUnCoursAAnnale,
  seriesTracees,
} from '../../../../../../../test/helpers/formations/cours/corrige/cours-a-annale';
import {
  arithmetique,
  enFrancais,
  euros,
  geometrique,
  premierRangOu,
  sommeDesTermes,
} from '../../../../../../../test/helpers/formations/cours/corrige/suites-de-cours';
import { texteDeLEcran } from '../../../../../../../test/helpers/formations/cours/feuille-de-cours';
import {
  attendreLaFeuille,
  corrigeDeFeuille,
  votesDuContenu,
} from '../../../../../../../test/helpers/formations/cours/fiche-de-cours';
import { corrigerFeuille } from '../../../../domain/cours/correction/CorrectionProduction';
import { COURS_B1_08 } from './b1-08.cours';

const acquise = (capital: number, taux: number, periodes: number): number =>
  geometrique(capital, 1 + taux, 0)(periodes);
const actuelle = (somme: number, taux: number, periodes: number): number =>
  somme / (1 + taux) ** periodes;
const auMemeTaux = (somme: number, taux: number, periodes: number): number =>
  somme * (1 - taux) ** periodes;
const simples = (capital: number, taux: number, periodes: number): number =>
  capital * (1 + taux * periodes);
const totalVerse = (versement: number, taux: number, nombre: number): number =>
  sommeDesTermes(geometrique(versement, 1 + taux, 0), 0, nombre - 1);
const touteLaDuree = (
  versement: number,
  taux: number,
  nombre: number,
): number => nombre * acquise(versement, taux, nombre - 1);
const tauxMensuel = (annuel: number): number => (1 + annuel) ** (1 / 12) - 1;

const auCentime = (valeur: number): number => Number(valeur.toFixed(2));
const pourCent = (taux: number, decimales: number): string =>
  `${enFrancais(taux * 100, decimales)} %`;

const versementA = arithmetique(200, 40, 1);
const VERSE_A = sommeDesTermes(versementA, 1, 10);
const PRIME_A = 30;
const TOTAL_A = VERSE_A + PRIME_A;
const TOTAL_B = totalVerse(380, 0.00295, 10);
const TOUTE_LA_DUREE_B = touteLaDuree(380, 0.00295, 10);
const RANG_DE_LA_CAGNOTTE = premierRangOu(
  geometrique(1000, 1.04, 0),
  (valeur) => valeur > 1200,
  0,
);

const ENONCE = [
  'non officiel',
  '10 mois',
  '200 €',
  '40 €',
  '30 €',
  '380 €',
  '3,6 %',
  '0,295 %',
  'Uₙ = 160 + 40n',
  'U₁ + U₂ + … + Uₙ = n × (U₁ + Uₙ) ÷ 2',
  'Vₙ = a × ((1 + t)ⁿ − 1) ÷ t',
];

const ALGORITHME =
  '1. N ← 1\n2. U ← 200\n3. S ← 200\n4. Tant que N < 10\n5. N ← N + 1\n6. U ← …\n7. S ← …\n8. Fin Tant que';

const DONNEES_DES_ECRANS = {
  'B1-08-A1-02-MISSION': '3 % | 12 000 € | 4 | 8 000 € | 1 500 €',
  'B1-08-A2-04-EXEMPLE': '2 000 € | 3 % | 4',
  'B1-08-A2-05-EXERCICE': '12 000 € | 5 | 3 %',
  'B1-08-A2-06-CAS-NEUF':
    '1 600 € | 0,4 % | 10 | 1 000 € | 1 | 2026 | 4 % | 1 200 €',
  'B1-08-A3-04-EXEMPLE': '5 000 € | 3 | 4 %',
  'B1-08-A3-05-EXERCICE': '8 000 € | 4 | 3 % | 5 000 € | 5 400 € | 2 | 5 %',
  'B1-08-A3-06-CAS-NEUF': '3 000 € | 18 | 0,3 %',
  'B1-08-A4-04-EXEMPLE': '600 € | 1 | 5 %',
  'B1-08-A4-05-EXERCICE': '1 500 € | 1 | 3 %',
};

const JUGEMENTS = {
  'b1-08-a2-vote-deux-ans': `${enFrancais(acquise(100, 0.1, 2), 0)} €`,
  'b1-08-a2-vote-coefficient': enFrancais(1 + 0.02, 2),
  'b1-08-a2-hausse': pourCent(acquise(1, 0.03, 5) - 1, 1),
  'b1-08-a2-mensuel': pourCent(tauxMensuel(0.03), 3),
  'b1-08-a2-neuf-annuel': pourCent(acquise(1, 0.004, 12) - 1, 2),
  'b1-08-a3-vote-un-an': `${enFrancais(actuelle(330, 0.1, 1), 0)} €`,
  'b1-08-a3-vote-remonter': 'On divise par 1,05',
  'b1-08-a3-comparer':
    actuelle(5400, 0.05, 2) < 5000 ? 'Les 5 000 €' : 'Les 5 400 €',
  'b1-08-a3-neuf-formule': '=B1/(1+B2)^B3',
  'b1-08-a4-vote-duree': `${2029 - 2026} ans`,
  'b1-08-a4-vote-deux': `${enFrancais(totalVerse(100, 0.1, 2), 0)} €`,
  'b1-08-a4-annale-terme': 'Uₙ = 200 + (n − 1) × 40',
  'b1-08-a4-annale-ligne-u': 'U ← U + 40',
  'b1-08-a4-annale-ligne-s': 'S ← S + U',
  'b1-08-a4-annale-mensuel': '1,036^(1/12) − 1',
  'b1-08-a4-annale-choix': TOTAL_B > TOTAL_A ? 'La banque B' : 'La banque A',
  'b1-08-r-composes': `${euros(acquise(500, 0.04, 2))} €`,
  'b1-08-r-coefficient': enFrancais(1 + 0.07, 2),
  'b1-08-r-taux-annuel': pourCent(acquise(1, 0.01, 12) - 1, 2),
  'b1-08-r-taux-mensuel': '1,05^(1/12) − 1',
  'b1-08-r-diviser': 'On divise par (1 + t)⁶',
  'b1-08-r-valeur-actuelle': `${euros(actuelle(441, 0.05, 2))} €`,
  'b1-08-r-comparer': 'Moins de 1 000 €',
  'b1-08-r-trois-versements': `${enFrancais(totalVerse(200, 0.1, 3), 0)} €`,
  'b1-08-r-dernier': 'Rien',
  'b1-08-r-suivant': `${enFrancais(2000 * 1.03 + 500, 0)} €`,
  'b1-08-r-nombre': String(2025 - 2011 + 1),
  'b1-08-r-figer': '$K$1',
} as const;

const piegesDuVote = (id: string): readonly string[] =>
  votesDuContenu(COURS_B1_08)
    .find((vote) => vote.id === id)
    ?.options.filter(({ confusion }) => confusion !== null)
    .map(({ libelle }) => libelle) ?? [];

const seriesDe = (screenId: string) => seriesTracees(COURS_B1_08, screenId);

const suite = (
  valeur: (rang: number) => number,
  premier: number,
  dernier: number,
): number[] =>
  Array.from({ length: dernier - premier + 1 }, (_, ecart) =>
    auCentime(valeur(premier + ecart)),
  );

describe('B108-1 · le cours se recalcule', () => {
  decrireUnCoursAAnnale(COURS_B1_08, {
    enonce: ENONCE,
    donnees: DONNEES_DES_ECRANS,
    jugements: JUGEMENTS,
    numeriques: {
      'b1-08-a2-valeur': [
        acquise(12000, 0.03, 5),
        simples(12000, 0.03, 5),
        acquise(12000, 0.03, 4),
      ].map(auCentime),
      'b1-08-a2-interets': [
        acquise(12000, 0.03, 5) - 12000,
        simples(12000, 0.03, 5) - 12000,
        acquise(12000, 0.03, 4) - 12000,
      ].map(auCentime),
      'b1-08-a2-neuf-prime': [
        acquise(1600, 0.004, 10),
        simples(1600, 0.004, 10),
        acquise(1600, 0.004, 9),
      ].map(auCentime),
      'b1-08-a2-neuf-annee': [
        2026 + RANG_DE_LA_CAGNOTTE,
        2026 + RANG_DE_LA_CAGNOTTE - 1,
        RANG_DE_LA_CAGNOTTE,
      ],
      'b1-08-a3-terrasse': [
        actuelle(8000, 0.03, 4),
        acquise(8000, 0.03, 4),
        auMemeTaux(8000, 0.03, 4),
      ].map(auCentime),
      'b1-08-a3-client': [
        actuelle(5400, 0.05, 2),
        acquise(5400, 0.05, 2),
        auMemeTaux(5400, 0.05, 2),
      ].map(auCentime),
      'b1-08-a3-neuf-placer': [
        actuelle(3000, 0.003, 18),
        acquise(3000, 0.003, 18),
        auMemeTaux(3000, 0.003, 18),
      ].map(auCentime),
      'b1-08-a3-neuf-interets': [
        3000 - actuelle(3000, 0.003, 18),
        simples(actuelle(3000, 0.003, 18), 0.003, 18) -
          actuelle(3000, 0.003, 18),
        acquise(3000, 0.003, 18) - 3000,
      ].map(auCentime),
      'b1-08-a4-annale-dernier': [
        versementA(10),
        versementA(11),
        versementA(9),
      ],
      'b1-08-a4-annale-total-a': [
        TOTAL_A,
        versementA(10) + PRIME_A,
        TOTAL_A - versementA(10),
      ],
      'b1-08-a4-annale-total-b': [TOTAL_B, 10 * 380, TOUTE_LA_DUREE_B].map(
        auCentime,
      ),
    },
  });

  it('dit « d’après » et jamais « annale » ou « énoncé officiel » pour le dernier exercice', () => {
    attendreUnExerciceDApres(COURS_B1_08, 'Nouvelle-Calédonie 2018');
  });

  it('exécute l’algorithme affiché avec les bonnes lignes, et lui seul', () => {
    const juste = (id: string): string =>
      votesDuContenu(COURS_B1_08)
        .find((vote) => vote.id === id)
        ?.options.find(({ confusion }) => confusion === null)?.libelle ?? '';
    const affiches = textesAvecAlgorithme(COURS_B1_08);

    expect(affiches).toHaveLength(1);
    expect(affiches[0]).toContain(ALGORITHME);
    expect(
      executerAlgorithme(
        ALGORITHME.replace('U ← …', juste('b1-08-a4-annale-ligne-u')).replace(
          'S ← …',
          juste('b1-08-a4-annale-ligne-s'),
        ),
      ),
    ).toEqual({ N: 10, U: versementA(10), S: VERSE_A });
  });

  it('rattache chaque mauvaise ligne du total à son erreur, et calcule avant de comparer', () => {
    const votes = votesDuContenu(COURS_B1_08);
    const texte = texteDeLEcran(COURS_B1_08, 'B1-08-A3-05-EXERCICE');

    expect(
      votes
        .find(({ id }) => id === 'b1-08-a4-annale-ligne-s')
        ?.options.map(({ confusion }) => confusion)
        .filter((confusion) => confusion !== null),
    ).toEqual(['terme-pris-pour-somme', 'terme-pris-pour-somme']);
    expect(texte.indexOf('b1-08-a3-client')).toBeLessThan(
      texte.indexOf('b1-08-a3-comparer'),
    );
  });

  it('ne chiffre aucun écart dans les choix d’une conclusion dont le calcul est demandé à côté', () => {
    const choixDe = (id: string): string[] =>
      votesDuContenu(COURS_B1_08)
        .filter((vote) => vote.id === id)
        .flatMap(({ options }) => options.map(({ libelle }) => libelle));

    expect(new Set(choixDe('b1-08-a3-comparer'))).toEqual(
      new Set(['Les 5 000 €', 'Les 5 400 €', 'Elles valent autant']),
    );
    expect(new Set(choixDe('b1-08-a4-annale-choix'))).toEqual(
      new Set(['La banque A', 'La banque B', 'Les deux laissent autant']),
    );
  });

  it('recalcule les mauvaises réponses chiffrées des votes depuis leur erreur', () => {
    const attendus: Record<string, readonly string[]> = {
      'b1-08-a2-vote-deux-ans': [
        `${simples(100, 0.1, 2)} €`,
        `${enFrancais(acquise(100, 0.1, 1), 0)} €`,
      ],
      'b1-08-a2-hausse': [
        pourCent(0.03 * 5, 0),
        pourCent(acquise(1, 0.03, 5), 1),
      ],
      'b1-08-a2-mensuel': [
        pourCent(0.03 / 12, 2),
        `${enFrancais(1 + tauxMensuel(0.03), 3)} %`,
      ],
      'b1-08-a2-neuf-annuel': [
        pourCent(0.004 * 12, 1),
        pourCent(acquise(1, 0.004, 12), 2),
      ],
      'b1-08-a3-vote-un-an': [
        `${enFrancais(auMemeTaux(330, 0.1, 1), 0)} €`,
        `${enFrancais(acquise(330, 0.1, 1), 0)} €`,
      ],
      'b1-08-a4-vote-deux': [
        '200 €',
        `${enFrancais(touteLaDuree(100, 0.1, 2), 0)} €`,
      ],
      'b1-08-r-composes': [
        `${euros(simples(500, 0.04, 2))} €`,
        `${euros(acquise(500, 0.04, 1))} €`,
      ],
      'b1-08-r-taux-annuel': [
        pourCent(0.12, 0),
        pourCent(acquise(1, 0.01, 12), 2),
      ],
      'b1-08-r-valeur-actuelle': [
        `${euros(acquise(441, 0.05, 2))} €`,
        `${euros(auMemeTaux(441, 0.05, 2))} €`,
      ],
      'b1-08-r-trois-versements': [
        '600 €',
        `${enFrancais(touteLaDuree(200, 0.1, 3), 0)} €`,
      ],
      'b1-08-r-suivant': ['2 500 €', `${enFrancais(2500 * 1.03, 0)} €`],
    };

    Object.entries(attendus).forEach(([id, pieges]) =>
      expect([id, new Set(piegesDuVote(id))]).toEqual([id, new Set(pieges)]),
    );
  });

  it('recalcule la feuille du plan d’épargne et reconnaît la feuille juste', () => {
    const corrige = corrigeDeFeuille(
      buildCoursDuContenu(COURS_B1_08),
      'b1-08-a4-tableur-plan',
    );
    const total = (nombre: number): number => totalVerse(1500, 0.03, nombre);
    const versements = [2, 3, 4, 5, 6];

    attendreLaFeuille(corrige, {
      B2: [1500],
      ...Object.fromEntries(
        versements.flatMap((nombre) => [
          [
            `B${nombre + 1}`,
            [total(nombre), nombre === 2 ? 2 * 1500 : total(2)],
          ],
          [
            `C${nombre + 1}`,
            [
              total(nombre) - nombre * 1500,
              nombre === 2 ? total(2) - 1500 : total(nombre),
            ],
          ],
        ]),
      ),
    });
    expect(
      corrigerFeuille(corrige, {
        B2: '=H1',
        ...Object.fromEntries(
          versements.flatMap((nombre) => [
            [`B${nombre + 1}`, `=B${nombre}*(1+$F$1)+$H$1`],
            [`C${nombre + 1}`, `=B${nombre + 1}-A${nombre + 1}*$H$1`],
          ]),
        ),
      }).score,
    ).toBe(1);
  });

  it('recalcule les exemples, les corrections et les notes que les égalités ne lisent pas', () => {
    const texteEntier = JSON.stringify(COURS_B1_08.ecrans);
    const valeurs = [3, 2, 1, 0].map((duree) => acquise(1000, 0.1, duree));

    [
      acquise(2000, 0.03, 4),
      actuelle(5000, 0.04, 3),
      totalVerse(600, 0.05, 3),
      (600 * (1.05 ** 3 - 1)) / 0.05,
      (380 * (1.00295 ** 10 - 1)) / 0.00295,
      totalVerse(1500, 0.03, 6),
      5000 - auCentime(actuelle(5400, 0.05, 2)),
      TOTAL_B - TOTAL_A,
    ].forEach((somme) => expect(texteEntier).toContain(`${euros(somme)}`));
    [1.03, 1.036].forEach((annuel) =>
      expect(texteEntier).toContain(enFrancais(annuel ** (1 / 12), 5)),
    );
    expect(texteEntier).toContain(
      `${enFrancais(
        valeurs.reduce((somme, valeur) => somme + valeur, 0),
        0,
      )} €`,
    );
    expect(VERSE_A).toBe(10 * 380);
  });

  it('dessine les valeurs que ses légendes annoncent', () => {
    expect(seriesDe('B1-08-A2-02-GRAPHE-INTERETS')).toEqual([
      suite((n) => acquise(1000, 0.2, n), 0, 4),
      suite((n) => simples(1000, 0.2, n), 0, 4),
    ]);
    expect(seriesDe('B1-08-A3-02-GRAPHE-ACTUELLE')).toEqual([
      suite((n) => actuelle(1000, 0.25, n), 0, 4),
    ]);
    expect(seriesDe('B1-08-A4-02-GRAPHE-VERSEMENTS')).toEqual([
      suite(() => 1000, 1, 4),
      suite((rang) => acquise(1000, 0.1, 4 - rang), 1, 4),
    ]);
  });
});
