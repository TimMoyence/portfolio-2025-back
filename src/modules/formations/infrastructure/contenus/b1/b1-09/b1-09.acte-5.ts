import type { AuMoinsUnModifiable } from '../../../../../../common/domain/objets/au-moins-un';
import * as moteur from '../../briques';
import {
  ANNUITE_POUR_AMORTISSEMENT,
  CAPITAL_INITIAL,
  CONCEPTS_DU_COURS,
  DERNIER_TERME,
  MEME_TAUX,
  NOMBRE_DE_TERMES,
  NON_FIGEE,
  SENS,
  TAUX,
  TOTAL_REMBOURSE,
} from './b1-09.donnees';

const QUESTIONS_DU_RAPPEL: AuMoinsUnModifiable<moteur.VoteDuCours> = [
  moteur.rappel(
    'b1-09-r-calcul',
    'annuites',
    '5 000 € à 3 % par an, remboursés en 4 annuités constantes. Quel calcul donne l’annuité ?',
    '5 000 × 0,03 ÷ (1 − 1,03⁻⁴)',
    [
      ['5 000 ÷ 4', ANNUITE_POUR_AMORTISSEMENT],
      ['5 000 × 1,03 ÷ (1 − 1,03⁻⁴)', TAUX],
    ],
  ),
  moteur.rappel(
    'b1-09-r-puissance',
    'annuites',
    'Que veut dire (1 + t)⁻ⁿ ?',
    '1 ÷ (1 + t)ⁿ',
    [
      ['(1 + t)ⁿ', MEME_TAUX],
      ['(1 − t)ⁿ', MEME_TAUX],
    ],
  ),
  moteur.rappel(
    'b1-09-r-ordre',
    'annuites',
    '6 000 € sur 3 ans, avec intérêts, en 3 annuités constantes. Que vaut une annuité ?',
    'Plus de 2 000 €',
    [
      ['Exactement 2 000 €', ANNUITE_POUR_AMORTISSEMENT],
      ['Moins de 2 000 €', SENS],
    ],
  ),
  moteur.rappel(
    'b1-09-r-interets',
    'tableau-d-amortissement',
    'On a emprunté 9 000 €, à 6 % par an. On doit encore 8 000 € au début de l’année. L’annuité est de 1 540 €. Quels sont les intérêts de l’année ?',
    '480 €',
    [
      ['540 €', CAPITAL_INITIAL],
      ['92,40 €', ANNUITE_POUR_AMORTISSEMENT],
    ],
  ),
  moteur.rappel(
    'b1-09-r-amortissement',
    'tableau-d-amortissement',
    'Annuité de 1 700 €, dont 260 € d’intérêts. De combien la dette baisse-t-elle ?',
    '1 440 €',
    [
      ['1 700 €', ANNUITE_POUR_AMORTISSEMENT],
      ['1 960 €', SENS],
    ],
  ),
  moteur.rappel(
    'b1-09-r-interets-baissent',
    'tableau-d-amortissement',
    'Annuité constante : comment évoluent les intérêts ?',
    'Ils baissent',
    [
      ['Ils restent les mêmes', CAPITAL_INITIAL],
      ['Ils augmentent', SENS],
    ],
  ),
  moteur.rappel(
    'b1-09-r-capital-augmente',
    'tableau-d-amortissement',
    'Annuité constante : comment évolue le capital remboursé chaque année ?',
    'Il augmente',
    [
      ['Il reste le même', ANNUITE_POUR_AMORTISSEMENT],
      ['Il baisse', SENS],
    ],
  ),
  moteur.rappel(
    'b1-09-r-solde',
    'tableau-d-amortissement',
    'Que vaut le capital dû à la fin de la dernière année ?',
    'Zéro, aux arrondis près',
    [
      ['Une annuité', ANNUITE_POUR_AMORTISSEMENT],
      ['Le capital emprunté', CAPITAL_INITIAL],
    ],
  ),
  moteur.rappel(
    'b1-09-r-cout',
    'cout-du-credit',
    'On emprunte 5 000 € et on paie 8 annuités de 700 €. Combien coûte le crédit ?',
    '600 €',
    [
      ['5 600 €', TOTAL_REMBOURSE],
      ['75 €', DERNIER_TERME],
    ],
  ),
  moteur.rappel(
    'b1-09-r-somme',
    'cout-du-credit',
    'Trois ans d’intérêts : 125 €, 85 € et 45 €. Combien coûte le crédit ?',
    '255 €',
    [
      ['45 €', DERNIER_TERME],
      ['210 €', NOMBRE_DE_TERMES],
    ],
  ),
  moteur.rappel(
    'b1-09-r-duree',
    'cout-du-credit',
    'Même somme, même taux, mais on rembourse plus longtemps. Que se passe-t-il ?',
    'L’annuité baisse et le coût augmente',
    [
      ['L’annuité et le coût baissent', DERNIER_TERME],
      ['L’annuité et le coût augmentent', SENS],
    ],
  ),
  moteur.rappel(
    'b1-09-r-figer',
    'tableur',
    'Taux en K1, capital dû au début de l’année en B7. Quelle formule recopier vers le bas pour les intérêts ?',
    '=B7*$K$1',
    [
      ['=B7*K1', NON_FIGEE],
      ['=$B$7*$K$1', CAPITAL_INITIAL],
    ],
  ),
];

export const ACTE_5: moteur.Acte = [
  moteur.rappelDeToutLeCours(
    { screenId: 'B1-09-A5-01-RAPPEL', concepts: [...CONCEPTS_DU_COURS] },
    'b1-09-a5-rappel',
    QUESTIONS_DU_RAPPEL,
    '« 480 € » : 6 % des 8 000 € encore dus.',
    '« 1 440 € » : 1 700 − 260 = 1 440.',
    '« 600 € » : 8 × 700 = 5 600, moins les 5 000 € reçus.',
    '« 255 € » : 125 + 85 + 45 = 255.',
  ),
  moteur.ficheMemo(
    {
      screenId: 'B1-09-A5-02-FICHE-MEMO',
      titre: 'Fiche mémo : emprunter',
      concepts: [...CONCEPTS_DU_COURS],
    },
    [
      {
        title: 'Annuité constante',
        description: 'Combien paie-t-on chaque année ?',
        back: 'a = C × t ÷ (1 − (1 + t)⁻ⁿ). C : capital emprunté ; t : taux ; n : nombre d’annuités.',
      },
      {
        title: 'Puissance négative',
        description: 'Que veut dire (1 + t)⁻ⁿ ?',
        back: '(1 + t)⁻ⁿ = 1 ÷ (1 + t)ⁿ.',
      },
      {
        title: 'Contrôler l’annuité',
        description: 'Le résultat est-il possible ?',
        back: 'À cause des intérêts, a dépasse C ÷ n.',
      },
      {
        title: 'Intérêts de l’année',
        description: 'Sur quelle somme les calculer ?',
        back: 'intérêts = capital dû au début × t',
      },
      {
        title: 'Amortissement',
        description: 'De combien la dette baisse-t-elle ?',
        back: 'amortissement = annuité − intérêts.',
      },
      {
        title: 'Capital dû à la fin',
        description: 'Combien doit-on encore ?',
        back: 'capital à la fin = capital au début − amortissement',
      },
      {
        title: 'Coût du crédit',
        description: 'Combien l’emprunt coûte-t-il en tout ?',
        back: 'coût = n × a − C. C’est aussi la somme des intérêts.',
      },
      {
        title: 'Allonger la durée',
        description: 'Que gagne-t-on, que perd-on ?',
        back: 'À taux égal, l’annuité baisse et le coût augmente.',
      },
    ],
  ),
];
