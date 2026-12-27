import type { AuMoinsUnModifiable } from '../../../../../../common/domain/objets/au-moins-un';
import * as moteur from '../../briques';
import {
  ANNEE,
  BORNE,
  CONCEPTS_DU_COURS,
  CONDITION,
  DERNIER_TERME,
  NATURE,
  NOMBRE_DE_TERMES,
  RANG,
  SEUIL,
  TAUX,
} from './b1-07.donnees';

const QUESTIONS_DU_RAPPEL: AuMoinsUnModifiable<moteur.VoteDuCours> = [
  moteur.rappel(
    'b1-07-r-premier-rang',
    'algorithme-de-seuil',
    'Une suite croissante donne u₂₀ = 480 et u₂₁ = 510. Quel est le premier rang où elle dépasse 500 ?',
    '21',
    [
      ['20', SEUIL],
      ['22', RANG],
    ],
  ),
  moteur.rappel(
    'b1-07-r-arrondir',
    'algorithme-de-seuil',
    'On trouve n > 26,3. Quel est le premier rang qui convient ?',
    '27',
    [
      ['26', SEUIL],
      ['26,3', SEUIL],
    ],
  ),
  moteur.rappel(
    'b1-07-r-annee',
    'algorithme-de-seuil',
    'Le rang 0 est l’année 2010. À quelle année correspond le rang 9 ?',
    '2019',
    [
      ['2018', RANG],
      ['9', ANNEE],
    ],
  ),
  moteur.rappel(
    'b1-07-r-atteindre',
    'algorithme-de-seuil',
    'Quelle inégalité traduit « uₙ atteint 200 », pour une suite croissante ?',
    'uₙ ≥ 200',
    [
      ['uₙ > 200', BORNE],
      ['uₙ ≤ 200', CONDITION],
    ],
  ),
  moteur.rappel(
    'b1-07-r-cumul',
    'somme-de-termes',
    'On verse 35 €, puis 45 €, puis 55 €. Quel est le cumul ?',
    '135 €',
    [
      ['55 €', DERNIER_TERME],
      ['100 €', NOMBRE_DE_TERMES],
    ],
  ),
  moteur.rappel(
    'b1-07-r-cumul-suivant',
    'somme-de-termes',
    'Le cumul vaut 700 € au 5ᵉ mois. Le 6ᵉ versement est de 95 €. Que vaut le cumul au 6ᵉ mois ?',
    '795 €',
    [
      ['95 €', DERNIER_TERME],
      ['700 €', NOMBRE_DE_TERMES],
    ],
  ),
  moteur.rappel(
    'b1-07-r-comparer',
    'somme-de-termes',
    '« Aura-t-on dépensé plus de 1 000 € en tout ? » Que compare-t-on à 1 000 € ?',
    'Le cumul',
    [
      ['Le dernier terme', DERNIER_TERME],
      ['Le cumul sans le dernier terme', NOMBRE_DE_TERMES],
    ],
  ),
  moteur.rappel(
    'b1-07-r-condition',
    'algorithme-de-seuil',
    'On cherche quand U dépasse 650. Quelle condition écrire après « Tant que » ?',
    'U ≤ 650',
    [
      ['U > 650', CONDITION],
      ['U < 650', BORNE],
    ],
  ),
  moteur.rappel(
    'b1-07-r-sortie',
    'algorithme-de-seuil',
    'U ← 17. Tant que U < 68 : U ← U × 2. Fin Tant que. Que vaut U à la fin ?',
    '68',
    [
      ['34', SEUIL],
      ['136', BORNE],
    ],
  ),
  moteur.rappel(
    'b1-07-r-passages',
    'algorithme-de-seuil',
    'N ← 0 ; U ← 14. Tant que U < 200 : N ← N + 1 ; U ← U + 14. Fin Tant que. Que vaut N à la fin ?',
    '14',
    [
      ['13', SEUIL],
      ['15', RANG],
    ],
  ),
  moteur.rappel(
    'b1-07-r-ligne',
    'suite-geometrique',
    'U augmente de 23 % à chaque passage. Quelle ligne écrire dans la boucle ?',
    'U ← U × 1,23',
    [
      ['U ← U + 23', NATURE],
      ['U ← U × 0,23', TAUX],
    ],
  ),
  moteur.rappel(
    'b1-07-r-jamais',
    'algorithme-de-seuil',
    'La condition après « Tant que » est fausse dès le départ. Combien de passages la boucle fait-elle ?',
    'Aucun',
    [
      ['Un seul', CONDITION],
      ['Une infinité', CONDITION],
    ],
  ),
];

export const ACTE_5: moteur.Acte = [
  moteur.rappelDeToutLeCours(
    { screenId: 'B1-07-A5-01-RAPPEL', concepts: [...CONCEPTS_DU_COURS] },
    'b1-07-a5-rappel',
    QUESTIONS_DU_RAPPEL,
    'Correction de « 21 » : 480 ne suffit pas, 510 suffit.',
    'Correction de « 68 » : 17, 34, 68. À 68, la condition U < 68 est fausse, la boucle s’arrête.',
    'Correction de « 14 » : treize passages donnent 196, il en faut un de plus.',
    'Correction de « Aucun » : la condition se teste avant chaque passage, le premier compris.',
  ),
  moteur.ficheMemo(
    {
      screenId: 'B1-07-A5-02-FICHE-MEMO',
      titre: 'Fiche mémo : seuils, cumuls et algorithmes',
      concepts: [...CONCEPTS_DU_COURS],
    },
    [
      {
        title: 'Chercher un seuil',
        description: 'Quel rang garder ?',
        back: 'Le premier rang qui convient. Preuve, si la suite monte toujours ou descend toujours : le rang d’avant ne convient pas, celui-ci convient.',
      },
      {
        title: 'Écrire uₙ',
        description: 'Avec quelle formule essayer ?',
        back: 'On ajoute r : uₙ = u₀ + n × r. Taux t : uₙ = u₀ × (1 + t)ⁿ. Pour − 5 %, t = −0,05.',
      },
      {
        title: 'Atteindre, dépasser',
        description: 'Avec ou sans le signe égal ?',
        back: 'En montant, atteindre s : uₙ ≥ s. Dépasser s : uₙ > s. Passer sous s : uₙ < s.',
      },
      {
        title: 'Rang ou année ?',
        description: 'Que demande la question ?',
        back: 'Année = année du rang 0 + rang.',
      },
      {
        title: 'Cumul',
        description: 'Comment le calculer ligne après ligne ?',
        back: 'Premier cumul = premier terme. Ensuite : cumul du dessus + terme de la ligne.',
      },
      {
        title: 'Terme ou cumul ?',
        description: 'Que compare-t-on au budget ?',
        back: '« Ce mois-ci » : le terme. « En tout » : le cumul.',
      },
      {
        title: '« Tant que »',
        description: 'Quelle condition écrire ?',
        back: 'La condition pour continuer, donc le contraire de l’objectif. Objectif U > 90 : Tant que U ≤ 90.',
      },
      {
        title: 'Dans la boucle',
        description: 'Quelles lignes répéter ?',
        back: 'N ← N + 1 compte les passages. La ligne de U calcule le terme suivant.',
      },
      {
        title: 'À la fin',
        description: 'Que contient N ?',
        back: 'Le premier rang qui convient. Si une dernière ligne ajoute l’année de départ, N contient l’année.',
      },
    ],
  ),
];
