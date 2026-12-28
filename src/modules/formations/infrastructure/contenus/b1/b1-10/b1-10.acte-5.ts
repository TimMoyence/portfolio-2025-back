import type { AuMoinsUnModifiable } from '../../../../../../common/domain/objets/au-moins-un';
import * as moteur from '../../briques';
import {
  ABSCISSE,
  CONCEPTS_DU_COURS,
  COUT_MAL_RETIRE,
  NON_FIGEE,
  PENTE,
  RECETTE_POUR_BENEFICE,
  SANS_PRIX,
  SENS,
  SENS_DE_L_INEGALITE,
  SIGNE,
  SOMMET_DOUBLE,
} from './b1-10.donnees';

const QUESTIONS_DU_RAPPEL: AuMoinsUnModifiable<moteur.VoteDuCours> = [
  moteur.rappel(
    'b1-10-r-image',
    'fonction-affine',
    'f(x) = 7x + 30. Que vaut f(4) ?',
    '58',
    [
      ['127', PENTE],
      ['28', PENTE],
    ],
  ),
  moteur.rappel(
    'b1-10-r-pente',
    'fonction-affine',
    'Une droite passe de 80 à 50 quand x passe de 2 à 12. Que vaut le coefficient a ?',
    '−3',
    [
      ['3', SENS],
      ['80', PENTE],
    ],
  ),
  moteur.rappel(
    'b1-10-r-sens',
    'fonction-affine',
    'f(x) = 90 − 4x. Quand x augmente, que fait f(x) ?',
    'Elle baisse',
    [
      ['Elle augmente', SENS],
      ['Elle reste à 90', PENTE],
    ],
  ),
  moteur.rappel(
    'b1-10-r-inequation',
    'fonction-affine',
    '−2x ≥ −50. Que peut-on dire de x ?',
    'x ≤ 25',
    [
      ['x ≥ 25', SENS_DE_L_INEGALITE],
      ['x ≤ −25', SENS_DE_L_INEGALITE],
    ],
  ),
  moteur.rappel(
    'b1-10-r-recette',
    'fonctions-economiques',
    'Au prix de 9 €, on vend 60 places. Quelle est la recette ?',
    '540 €',
    [
      ['60 €', SANS_PRIX],
      ['69 €', SANS_PRIX],
    ],
  ),
  moteur.rappel(
    'b1-10-r-formule-recette',
    'fonctions-economiques',
    'Au prix x, on vend 100 − 2x places. Quelle formule donne la recette ?',
    '100x − 2x²',
    [
      ['100 − 2x', SANS_PRIX],
      ['100x − 2x', SANS_PRIX],
    ],
  ),
  moteur.rappel(
    'b1-10-r-sommet',
    'second-degre',
    'f(x) = −x² + 18x. Pour quelle valeur de x est-on au sommet ?',
    '9',
    [
      ['18', SOMMET_DOUBLE],
      ['−9', SIGNE],
    ],
  ),
  moteur.rappel(
    'b1-10-r-haut-ou-bas',
    'second-degre',
    'f(x) = 3x² − 24x + 100. Au sommet, que vaut f(x) ?',
    'Sa plus petite valeur',
    [
      ['Sa plus grande valeur', SIGNE],
      ['On ne peut pas savoir', SIGNE],
    ],
  ),
  moteur.rappel(
    'b1-10-r-valeur',
    'second-degre',
    'f(x) = −2x² + 20x, sommet en x = 5. Quelle est sa plus grande valeur ?',
    '50',
    [
      ['5', ABSCISSE],
      ['150', SIGNE],
    ],
  ),
  moteur.rappel(
    'b1-10-r-benefice',
    'fonctions-economiques',
    'Recette de 900 €, coût de 650 €. Quel est le bénéfice ?',
    '250 €',
    [
      ['900 €', RECETTE_POUR_BENEFICE],
      ['1 550 €', RECETTE_POUR_BENEFICE],
    ],
  ),
  moteur.rappel(
    'b1-10-r-soustraire',
    'fonctions-economiques',
    'R(x) = 50x et C(x) = 20x + 300. Quelle formule donne le bénéfice ?',
    '30x − 300',
    [
      ['30x + 300', COUT_MAL_RETIRE],
      ['70x + 300', COUT_MAL_RETIRE],
    ],
  ),
  moteur.rappel(
    'b1-10-r-figer',
    'tableur',
    'x est en A4, a est en F1 et b en F2. Quelle formule recopier vers le bas pour ax + b ?',
    '=A4*$F$1+$F$2',
    [
      ['=A4*F1+F2', NON_FIGEE],
      ['=A4*$F$2+$F$1', PENTE],
    ],
  ),
];

export const ACTE_5: moteur.Acte = [
  moteur.rappelDeToutLeCours(
    { screenId: 'B1-10-A5-01-RAPPEL', concepts: [...CONCEPTS_DU_COURS] },
    'b1-10-a5-rappel',
    QUESTIONS_DU_RAPPEL,
    '« −3 » : (50 − 80) ÷ (12 − 2) = −3.',
    '« x ≤ 25 » : on divise par −2, l’inégalité change de sens.',
    '« 9 » : −18 ÷ (2 × (−1)) = 9.',
    '« 30x − 300 » : 50x − 20x − 300.',
  ),
  moteur.ficheMemo(
    {
      screenId: 'B1-10-A5-02-FICHE-MEMO',
      titre: 'Fiche mémo : fixer un prix',
      concepts: [...CONCEPTS_DU_COURS],
    },
    [
      {
        title: 'Fonction affine',
        description: 'Que veulent dire a et b ?',
        back: 'f(x) = ax + b. a : ce qu’on ajoute quand x augmente de 1. b : la valeur pour x = 0.',
      },
      {
        title: 'Trouver a, puis b',
        description: 'On connaît deux points de la droite.',
        back: 'a = (y₂ − y₁) ÷ (x₂ − x₁), puis b = y₁ − a × x₁.',
      },
      {
        title: 'Diviser une inégalité',
        description: 'Que se passe-t-il avec un nombre négatif ?',
        back: 'On divise par un nombre négatif : le sens change.',
      },
      {
        title: 'Recette',
        description: 'Combien encaisse-t-on ?',
        back: 'recette = prix × quantité vendue.',
      },
      {
        title: 'Sommet',
        description: 'Où est le sommet de f(x) = ax² + bx + c ?',
        back: 'f(x) = ax² + bx + c : x = −b ÷ (2a). a négatif : le point le plus haut. a positif : le plus bas.',
      },
      {
        title: 'Valeur au sommet',
        description: 'Combien vaut le maximum ou le minimum ?',
        back: 'On remplace x par la valeur trouvée dans f(x).',
      },
      {
        title: 'Bénéfice',
        description: 'Combien reste-t-il ?',
        back: 'B(x) = R(x) − C(x)\n−(cx + d) = −cx − d',
      },
      {
        title: 'Le meilleur prix',
        description: 'Quel sommet chercher ?',
        back: 'Le sommet de B, pas celui de R.',
      },
    ],
  ),
];
