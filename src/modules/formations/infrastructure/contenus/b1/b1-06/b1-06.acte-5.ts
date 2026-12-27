import type { AuMoinsUnModifiable } from '../../../../../../common/domain/objets/au-moins-un';
import * as moteur from '../../briques';
import {
  CONCEPTS_DU_COURS,
  DERNIER_TERME,
  NATURE,
  NOMBRE_DE_TERMES,
  RANG,
  SENS,
  TAUX,
  TAUX_ADDITIONNES,
} from './b1-06.donnees';

const QUESTIONS_DU_RAPPEL: AuMoinsUnModifiable<moteur.VoteDuCours> = [
  moteur.rappel(
    'b1-06-r-ajouter',
    'suite-arithmetique',
    'On ajoute 9 à chaque étape. Quelle est la suite ?',
    'Arithmétique de raison 9',
    [
      ['Géométrique de raison 9', NATURE],
      ['Géométrique de raison 1,09', NATURE],
    ],
  ),
  moteur.rappel(
    'b1-06-r-taux',
    'suite-geometrique',
    '+ 3 % à chaque étape. Quelle est la suite ?',
    'Géométrique de raison 1,03',
    [
      ['Arithmétique de raison 3', NATURE],
      ['Géométrique de raison 0,03', TAUX],
    ],
  ),
  moteur.rappel(
    'b1-06-r-reconnaitre',
    'suite-geometrique',
    '2, puis 6, puis 18. Quelle est la suite ?',
    'Géométrique de raison 3',
    [
      ['Arithmétique de raison 4', NATURE],
      ['Arithmétique de raison 3', NATURE],
    ],
  ),
  moteur.rappel(
    'b1-06-r-depart-zero',
    'suite-arithmetique',
    'u₀ = 10 et r = 3. Que vaut u₄ ?',
    '22',
    [
      ['19', RANG],
      ['25', RANG],
    ],
  ),
  moteur.rappel(
    'b1-06-r-depart-un',
    'suite-arithmetique',
    'u₁ = 10 et r = 3. Que vaut u₄ ?',
    '19',
    [
      ['22', RANG],
      ['16', RANG],
    ],
  ),
  moteur.rappel(
    'b1-06-r-puissance',
    'suite-geometrique',
    'u₀ = 5 et q = 2. Que vaut u₃ ?',
    '40',
    [
      ['20', RANG],
      ['11', NATURE],
    ],
  ),
  moteur.rappel(
    'b1-06-r-baisse',
    'suite-geometrique',
    'Une valeur baisse de 20 % par an. Quelle est la raison ?',
    '0,8',
    [
      ['1,2', SENS],
      ['0,2', TAUX],
    ],
  ),
  moteur.rappel(
    'b1-06-r-decroit',
    'suite-arithmetique',
    'Une suite arithmétique a pour raison −4. Que fait-elle ?',
    'Elle décroît',
    [
      ['Elle croît', SENS],
      ['Elle reste constante', SENS],
    ],
  ),
  moteur.rappel(
    'b1-06-r-deux-hausses',
    'suite-geometrique',
    '+ 10 % deux années de suite : quelle hausse en tout ?',
    '21 %',
    [
      ['20 %', TAUX_ADDITIONNES],
      ['10 %', RANG],
    ],
  ),
  moteur.rappel(
    'b1-06-r-compter',
    'somme-de-termes',
    'Du rang 3 au rang 9, combien de termes ?',
    '7',
    [
      ['6', NOMBRE_DE_TERMES],
      ['8', NOMBRE_DE_TERMES],
    ],
  ),
  moteur.rappel(
    'b1-06-r-somme',
    'somme-de-termes',
    'Cinq termes d’une suite arithmétique, de 10 à 30. Que vaut leur somme ?',
    '100',
    [
      ['30', DERNIER_TERME],
      ['80', NOMBRE_DE_TERMES],
    ],
  ),
  moteur.rappel(
    'b1-06-r-cumul',
    'somme-de-termes',
    '« Combien a-t-on payé en cinq ans ? » Que calcule-t-on ?',
    'La somme des cinq termes',
    [
      ['Le cinquième terme', DERNIER_TERME],
      ['La somme des quatre premiers termes', NOMBRE_DE_TERMES],
    ],
  ),
];

export const ACTE_5: moteur.Acte = [
  moteur.rappelDeToutLeCours(
    { screenId: 'B1-06-A5-01-RAPPEL', concepts: [...CONCEPTS_DU_COURS] },
    'b1-06-a5-rappel',
    QUESTIONS_DU_RAPPEL,
    'Correction de « 22 », puis de « 19 » : faire compter les étapes, quatre depuis u₀, trois depuis u₁.',
    'Correction de « 40 » : 5 × 2 × 2 × 2.',
    'Correction de « 21 % » : la seconde hausse porte sur une valeur déjà montée.',
    'Correction de « 100 » : cinq termes, moyenne 20.',
  ),
  moteur.ficheMemo(
    {
      screenId: 'B1-06-A5-02-FICHE-MEMO',
      titre: 'Fiche mémo : suites arithmétiques et géométriques',
      concepts: [...CONCEPTS_DU_COURS],
    },
    [
      {
        title: 'Quelle suite ?',
        description: 'Ajoute-t-on ou multiplie-t-on ?',
        back: 'On ajoute toujours le même nombre : arithmétique, raison r. On multiplie toujours par le même nombre : géométrique, raison q. Tester sur deux passages.',
      },
      {
        title: 'Un taux',
        description:
          'Quelle raison pour une hausse ou une baisse d’un taux t ?',
        back: 'Hausse : q = 1 + t. Baisse : q = 1 − t. Pour 5 %, t = 0,05.',
      },
      {
        title: 'Terme, arithmétique',
        description: 'Comment aller droit au rang n ?',
        back: 'uₙ = u₀ + n × r, ou uₙ = u₁ + (n − 1) × r. Le multiplicateur de r est le nombre d’étapes.',
      },
      {
        title: 'Terme, géométrique',
        description: 'Comment aller droit au rang n ?',
        back: 'uₙ = u₀ × qⁿ, ou uₙ = u₁ × qⁿ⁻¹. L’exposant est le nombre d’étapes.',
      },
      {
        title: 'Sens',
        description: 'La suite monte-t-elle ?',
        back: 'Arithmétique : r positif monte, r négatif descend. Géométrique, premier terme positif : q > 1 monte, q entre 0 et 1 descend.',
      },
      {
        title: 'Combien de termes ?',
        description: 'Du rang p au rang n ?',
        back: 'n − p + 1 : les deux bouts comptent.',
      },
      {
        title: 'Somme, arithmétique',
        description: 'Quel total sur n termes ?',
        back: 'n × (premier + dernier) ÷ 2.',
      },
      {
        title: 'Somme, géométrique',
        description: 'Quel total sur n termes ?',
        back: 'Premier terme × (1 − qⁿ) ÷ (1 − q), avec q différent de 1.',
      },
      {
        title: 'Terme ou total ?',
        description: 'Que demande la question ?',
        back: '« La dixième année » : un terme. « Pendant dix ans », « en tout » : une somme.',
      },
    ],
  ),
];
