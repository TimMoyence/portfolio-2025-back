import { CONTENUS } from '../../index';

interface ChoixServis {
  readonly id: string;
  readonly enonce: string;
  readonly choix: readonly string[];
}

const ESPACE = '[\\s\\u00A0\\u202F]';
const DEUX_POINTS = new RegExp(`${ESPACE}:`, 'gu');
const MOT_DE_RAISON =
  /(?<!\p{L})(?:car|parce que|parce qu’|puisque|puisqu’|soit|donc)(?!\p{L})/iu;
const COMMENCE_PAR_UNE_VALEUR =
  /^(?:[\d=(−-]|\p{Lu}{2,}[(,]|\p{L}[^\s=]{0,8} ?=|\p{L}[\p{L}_]*[\^′(²³]|\p{L},)/u;
const VIRGULE_PUIS_ESPACE = new RegExp(`,${ESPACE}`, 'u');
const OPERATION = /[÷×+−^⁰¹²³⁴⁵⁶⁷⁸⁹]/u;
const EGAL = /[=≈]/u;

function estUnCalcul(choix: string): boolean {
  const egal = choix.search(EGAL);
  return egal > 0 && OPERATION.test(choix.slice(0, egal));
}
const DEMANDE_LE_CALCUL = /^Quel calcul/u;

function questionsDeVote(noeud: unknown): ChoixServis[] {
  if (Array.isArray(noeud)) {
    return noeud.flatMap(questionsDeVote);
  }
  if (typeof noeud !== 'object' || noeud === null) {
    return [];
  }
  const objet = noeud as Readonly<Record<string, unknown>>;
  const propres =
    objet.type === 'vote' && Array.isArray(objet.options)
      ? [
          {
            id: String(objet.id),
            enonce: String(objet.enonce),
            choix: (objet.options as readonly { libelle: string }[]).map(
              ({ libelle }) => libelle,
            ),
          },
        ]
      : [];
  return [...propres, ...Object.values(objet).flatMap(questionsDeVote)];
}

const QUESTIONS = CONTENUS.flatMap((contenu) => questionsDeVote(contenu));

function partiesGauches(choix: string): string[] {
  return [...choix.matchAll(DEUX_POINTS)].map(({ index }) => {
    const avant = choix.slice(0, index);
    const debut = Math.max(avant.lastIndexOf('·'), avant.lastIndexOf(';'));
    return avant.slice(debut + 1).trim();
  });
}

function libellesDeChampPartages(choix: readonly string[]): boolean {
  const [premier = [], ...autres] = choix.map(partiesGauches);
  return (
    premier.length > 0 &&
    autres.every((gauches) => gauches.join('|') === premier.join('|'))
  );
}

function justification(
  choix: string,
  { enonce, choix: tous }: ChoixServis,
): string | null {
  if (partiesGauches(choix).length > 0 && !libellesDeChampPartages(tous)) {
    return '(a) deux-points';
  }
  if (MOT_DE_RAISON.test(choix)) {
    return '(b) mot de raison';
  }
  if (COMMENCE_PAR_UNE_VALEUR.test(choix) && VIRGULE_PUIS_ESPACE.test(choix)) {
    return '(c) valeur suivie d’une apposition';
  }
  if (
    !choix.startsWith('=') &&
    estUnCalcul(choix) &&
    !DEMANDE_LE_CALCUL.test(enonce)
  ) {
    return '(d) calcul';
  }
  return null;
}

describe('QCM-1 · un choix de QCM donne une seule réponse à l’énoncé', () => {
  it('trouve des QCM dans les cours servis', () => {
    expect(QUESTIONS.length).toBeGreaterThan(100);
  });

  it('QCM-1 · aucun choix servi ne porte sa justification', () => {
    expect(
      QUESTIONS.flatMap((question) =>
        question.choix.flatMap((choix) => {
          const motif = justification(choix, question);
          return motif === null ? [] : [`${question.id} ${motif} : ${choix}`];
        }),
      ),
    ).toEqual([]);
  });

  it('QCM-1 · les choix d’une question restent deux à deux distincts', () => {
    expect(
      QUESTIONS.filter(
        ({ choix }) =>
          new Set(choix.map((libelle) => libelle.toLocaleLowerCase('fr')))
            .size !== choix.length,
      ).map(({ id, choix }) => `${id} : ${choix.join(' | ')}`),
    ).toEqual([]);
  });

  it.each([
    ['=SOMME(C3:C7)', 'Quelle formule ?'],
    ['Payée, ou délai d’au plus 60 jours', 'Quelle règle ?'],
    ['400 × e^(0,06 × 5)', 'Quel calcul donne V(5) ?'],
    ['50 000 ÷ 1,025³', 'Quelle valeur actuelle ?'],
    ['=OU(C2="France";G2="Oui")', 'Quelle formule ?'],
    ['f′(x) = 8x', 'Quelle dérivée ?'],
    ['Par 1,06', 'Par quel nombre ?'],
    ['CA_HT en Lignes, Boutique en Valeurs', 'Comment remplir le TCD ?'],
  ])('QCM-1 · admet « %s »', (choix, enonce) => {
    expect(
      justification(choix, { id: 'q', enonce, choix: [choix] }),
    ).toBeNull();
  });

  it.each([
    ['Par 1,06 : le coefficient multiplicateur 1 + 6 ÷ 100', '(a) deux-points'],
    [
      'Elles baissent chaque mois, car k = −0,04 est négatif',
      '(b) mot de raison',
    ],
    [
      '23, la demi-somme des deux valeurs du milieu',
      '(c) valeur suivie d’une apposition',
    ],
    ['ECARTYPEP, division par n', '(c) valeur suivie d’une apposition'],
    ['q = 0,20, le taux de la baisse', '(c) valeur suivie d’une apposition'],
    [
      'e^(x²), l’exponentielle reste la même',
      '(c) valeur suivie d’une apposition',
    ],
    [
      'P_L(A), la part des acheteurs parmi les clients de la lettre',
      '(c) valeur suivie d’une apposition',
    ],
    ['v², le dénominateur au carré', '(c) valeur suivie d’une apposition'],
    ['v, le dénominateur tel quel', '(c) valeur suivie d’une apposition'],
    ['200 ÷ 400 = 50 %', '(d) calcul'],
    ['200 ÷ 600 ≈ 33,3 %', '(d) calcul'],
    ['400 × e^(0,06 × 5), soit 400 × e^0,3', '(b) mot de raison'],
  ])('QCM-1 · refuse « %s »', (choix, motif) => {
    expect(
      justification(choix, {
        id: 'q',
        enonce: 'Combien ?',
        choix: [choix, 'autre'],
      }),
    ).toBe(motif);
  });

  it('QCM-1 · admet des libellés de champ communs à tous les choix', () => {
    const choix = [
      'À : email · Objet : Relance · Format : HTML',
      'À : email · Objet : Relance · Format : Texte',
    ];

    expect(
      choix.map((libelle) =>
        justification(libelle, { id: 'q', enonce: 'Quel envoi ?', choix }),
      ),
    ).toEqual([null, null]);
  });
});
