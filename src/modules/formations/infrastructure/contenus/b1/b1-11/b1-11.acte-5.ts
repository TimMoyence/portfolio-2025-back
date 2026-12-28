import type { AuMoinsUnModifiable } from '../../../../../../common/domain/objets/au-moins-un';
import * as moteur from '../../briques';
import {
  ABSCISSE,
  AJOUTER_OU_MULTIPLIER,
  COEFFICIENT_POUR_TAUX,
  CONCEPTS_DU_COURS,
  CONSTANTE,
  DERIVEE_SANS_K,
  DIVISION,
  EXPOSANT,
  K_POUR_TAUX,
  PRODUIT,
  RESTER_EN_Z,
  SEUIL,
  SIGNE_DE_F,
  SIGNE_DE_K,
  TESTER_LES_ENTIERS,
  TOUCHE_LOG,
  VALEUR_ET_PENTE,
} from './b1-11.donnees';

const QUESTIONS_DU_RAPPEL: AuMoinsUnModifiable<moteur.VoteDuCours> = [
  moteur.rappel(
    'b1-11-r-derivee',
    'fonction-derivee',
    'Quelle est la dérivée de f(x) = 6x² + 5x + 9 ?',
    '12x + 5',
    [
      ['6x + 5', EXPOSANT],
      ['12x + 14', CONSTANTE],
    ],
  ),
  moteur.rappel(
    'b1-11-r-sens',
    'variations-d-une-fonction',
    'f′(x) est négative quand x va de 2 à 9. Que fait f ?',
    'Elle descend',
    [
      ['Elle monte', SIGNE_DE_F],
      ['Elle est négative', SIGNE_DE_F],
    ],
  ),
  moteur.rappel(
    'b1-11-r-sommet',
    'variations-d-une-fonction',
    'f est une colline et f′(x) = −4x + 34. Où est son sommet ?',
    'En x = 8,5',
    [
      ['En x = 34', ABSCISSE],
      ['En x = 0', ABSCISSE],
    ],
  ),
  moteur.rappel(
    'b1-11-r-pente',
    'fonction-derivee',
    'f(3) = 20 et f′(3) = −7. Quelle est la pente en x = 3 ?',
    '−7',
    [
      ['20', VALEUR_ET_PENTE],
      ['3', VALEUR_ET_PENTE],
    ],
  ),
  moteur.rappel(
    'b1-11-r-depart',
    'fonction-exponentielle',
    'f(x) = 230e^(0,1x). Que vaut f(0) ?',
    '230',
    [
      ['0', PRODUIT],
      ['23', PRODUIT],
    ],
  ),
  moteur.rappel(
    'b1-11-r-signe-de-k',
    'fonction-exponentielle',
    'g(x) = 70e^(−0,3x). Quand x augmente, que fait g(x) ?',
    'Elle baisse sans atteindre 0',
    [
      ['Elle augmente', SIGNE_DE_K],
      ['Elle finit par être négative', AJOUTER_OU_MULTIPLIER],
    ],
  ),
  moteur.rappel(
    'b1-11-r-taux',
    'fonction-exponentielle',
    'Chaque année, on multiplie par e^0,05, soit environ 1,0513. Quel est le taux annuel ?',
    'Environ 5,13 %',
    [
      ['5 %', K_POUR_TAUX],
      ['Environ 105,13 %', COEFFICIENT_POUR_TAUX],
    ],
  ),
  moteur.rappel(
    'b1-11-r-derivee-exp',
    'fonction-derivee',
    'Quelle est la dérivée de 30e^(0,2x) ?',
    '6e^(0,2x)',
    [
      ['30e^(0,2x)', DERIVEE_SANS_K],
      ['150e^(0,2x)', DERIVEE_SANS_K],
    ],
  ),
  moteur.rappel(
    'b1-11-r-ln',
    'logarithme-neperien',
    'eˣ = 12. Que vaut x ?',
    'ln 12',
    [
      ['12 ÷ e', DIVISION],
      ['log 12', TOUCHE_LOG],
    ],
  ),
  moteur.rappel(
    'b1-11-r-isoler',
    'resolution-par-logarithme',
    '50e^(0,1x) = 400. Quelle égalité est juste ?',
    '0,1x = ln 8',
    [
      ['0,1x = 8', DIVISION],
      ['0,1x = log 8', TOUCHE_LOG],
    ],
  ),
  moteur.rappel(
    'b1-11-r-seuil',
    'resolution-par-logarithme',
    'x ≥ 7,2 mois. Au bout de combien de mois entiers le seuil est-il atteint ?',
    '8 mois',
    [
      ['7 mois', SEUIL, TESTER_LES_ENTIERS],
      ['7,2 mois', SEUIL, TESTER_LES_ENTIERS],
    ],
  ),
  moteur.rappel(
    'b1-11-r-retour',
    'ajustement-exponentiel',
    'z = ln y. On trouve z = 3,4. Que vaut y ?',
    'e^3,4',
    [
      ['3,4', RESTER_EN_Z],
      ['ln 3,4', RESTER_EN_Z],
    ],
  ),
];

export const ACTE_5: moteur.Acte = [
  moteur.rappelDeToutLeCours(
    { screenId: 'B1-11-A5-01-RAPPEL', concepts: [...CONCEPTS_DU_COURS] },
    'b1-11-a5-rappel',
    QUESTIONS_DU_RAPPEL,
    '« 12x + 5 » : 6x² donne 12x, 5x donne 5, et 9 disparaît.',
    '« En x = 8,5 » : −4x + 34 = 0, donc x = 34 ÷ 4.',
    '« 6e^(0,2x) » : 30 × 0,2 = 6.',
    '« 0,1x = ln 8 » : 400 ÷ 50 = 8, puis ln.',
  ),
  moteur.ficheMemo(
    {
      screenId: 'B1-11-A5-02-FICHE-MEMO',
      titre: 'Fiche mémo : suivre une croissance',
      concepts: [...CONCEPTS_DU_COURS],
    },
    [
      {
        title: 'La dérivée',
        description: 'Que dit f′(x) ? Comment la calculer ?',
        back: 'f′(x) est la pente de la courbe en x. (ax² + bx + c)′ = 2ax + b.',
      },
      {
        title: 'Monter ou descendre',
        description: 'Quel signe regarder ?',
        back: 'f′ positive : f monte. f′ négative : f descend.',
      },
      {
        title: 'Le sommet',
        description: 'Comment le trouver ?',
        back: 'On résout f′(x) = 0, et f′ change de signe.',
      },
      {
        title: 'L’exponentielle',
        description: 'Que veulent dire a et k ?',
        back: 'f(x) = ae^(kx). a : la valeur pour x = 0. Quand x augmente de 1, on multiplie par e^k.',
      },
      {
        title: 'Son sens',
        description: 'Monte-t-elle ou descend-elle ?',
        back: 'Avec a > 0. k positif : f monte. k négatif : f descend, sans atteindre 0. (ae^(kx))′ = ake^(kx).',
      },
      {
        title: 'Le logarithme',
        description: 'À quoi sert la touche ln ?',
        back: 'ln y est le nombre x tel que eˣ = y.',
      },
      {
        title: 'Trouver x',
        description: 'Comment résoudre ae^(kx) = s ?',
        back: 'ae^(kx) = s ; e^(kx) = s ÷ a ; x = ln(s ÷ a) ÷ k',
      },
      {
        title: 'Changer de variable',
        description: 'Les points ne sont pas alignés. Que faire ?',
        back: 'z = ln y ; z = ax + b ; y = e^z',
      },
    ],
  ),
];
