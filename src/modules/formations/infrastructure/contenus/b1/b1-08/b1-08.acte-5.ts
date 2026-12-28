import type { AuMoinsUnModifiable } from '../../../../../../common/domain/objets/au-moins-un';
import * as moteur from '../../briques';
import {
  ACTUALISATION_INVERSEE,
  CONCEPTS_DU_COURS,
  DATES_DIFFERENTES,
  INTERETS_SIMPLES,
  MEME_TAUX,
  NOMBRE_DE_TERMES,
  NON_FIGEE,
  RANG,
  SANS_INTERETS,
  TAUX,
  TAUX_ADDITIONNES,
  TAUX_DIVISE,
  TOUTE_LA_DUREE,
} from './b1-08.donnees';

const QUESTIONS_DU_RAPPEL: AuMoinsUnModifiable<moteur.VoteDuCours> = [
  moteur.rappel(
    'b1-08-r-composes',
    'interets-composes',
    'On place 500 € à 4 % par an, à intérêts composés. Combien a-t-on après 2 ans ?',
    '540,80 €',
    [
      ['540,00 €', INTERETS_SIMPLES],
      ['520,00 €', RANG],
    ],
  ),
  moteur.rappel(
    'b1-08-r-coefficient',
    'interets-composes',
    'Un placement rapporte 7 % par an. Par combien multiplie-t-on le capital chaque année ?',
    '1,07',
    [
      ['0,07', TAUX],
      ['7', TAUX],
    ],
  ),
  moteur.rappel(
    'b1-08-r-taux-annuel',
    'interets-composes',
    'Un compte rapporte 1 % par mois. Quel est le taux annuel équivalent ?',
    '12,68 %',
    [
      ['12 %', TAUX_ADDITIONNES],
      ['112,68 %', TAUX],
    ],
  ),
  moteur.rappel(
    'b1-08-r-taux-mensuel',
    'interets-composes',
    'Quel calcul donne le taux mensuel équivalent à 5 % par an ?',
    '1,05^(1/12) − 1',
    [
      ['0,05 ÷ 12', TAUX_DIVISE],
      ['0,05^(1/12)', TAUX],
    ],
  ),
  moteur.rappel(
    'b1-08-r-diviser',
    'valeur-actuelle',
    'Comment ramène-t-on à aujourd’hui une somme reçue dans 6 ans ?',
    'On divise par (1 + t)⁶',
    [
      ['On multiplie par (1 + t)⁶', ACTUALISATION_INVERSEE],
      ['On multiplie par (1 − t)⁶', MEME_TAUX],
    ],
  ),
  moteur.rappel(
    'b1-08-r-valeur-actuelle',
    'valeur-actuelle',
    'On veut 441 € dans 2 ans, à 5 % par an. Combien placer aujourd’hui ?',
    '400,00 €',
    [
      ['486,20 €', ACTUALISATION_INVERSEE],
      ['398,00 €', MEME_TAUX],
    ],
  ),
  moteur.rappel(
    'b1-08-r-comparer',
    'valeur-actuelle',
    'Avec un taux positif, combien valent aujourd’hui 1 000 € reçus dans 3 ans ?',
    'Moins de 1 000 €',
    [
      ['Plus de 1 000 €', ACTUALISATION_INVERSEE],
      ['Exactement 1 000 €', DATES_DIFFERENTES],
    ],
  ),
  moteur.rappel(
    'b1-08-r-trois-versements',
    'annuites',
    'On verse 200 € par an, trois fois, à 10 % par an. Quel est le total juste après le troisième versement ?',
    '662 €',
    [
      ['600 €', SANS_INTERETS],
      ['726 €', TOUTE_LA_DUREE],
    ],
  ),
  moteur.rappel(
    'b1-08-r-dernier',
    'annuites',
    'Juste après le dernier versement, combien ce dernier versement a-t-il rapporté ?',
    'Rien',
    [
      ['Un an d’intérêts', TOUTE_LA_DUREE],
      ['Autant que le premier', TOUTE_LA_DUREE],
    ],
  ),
  moteur.rappel(
    'b1-08-r-suivant',
    'annuites',
    'Le total est de 2 000 €. Un an passe, à 3 % par an, puis on verse 500 €. Quel est le nouveau total ?',
    '2 560 €',
    [
      ['2 500 €', SANS_INTERETS],
      ['2 575 €', TOUTE_LA_DUREE],
    ],
  ),
  moteur.rappel(
    'b1-08-r-nombre',
    'annuites',
    'On verse chaque 1er janvier, de 2011 à 2025 compris. Combien vaut n dans la formule de Vₙ ?',
    '15',
    [
      ['14', NOMBRE_DE_TERMES],
      ['16', NOMBRE_DE_TERMES],
    ],
  ),
  moteur.rappel(
    'b1-08-r-figer',
    'tableur',
    'Le taux est en K1. Comment l’écrire dans une formule qu’on recopie vers le bas ?',
    '$K$1',
    [
      ['K1', NON_FIGEE],
      ['$K1', NON_FIGEE],
    ],
  ),
];

export const ACTE_5: moteur.Acte = [
  moteur.rappelDeToutLeCours(
    { screenId: 'B1-08-A5-01-RAPPEL', concepts: [...CONCEPTS_DU_COURS] },
    'b1-08-a5-rappel',
    QUESTIONS_DU_RAPPEL,
  ),
  moteur.ficheMemo(
    {
      screenId: 'B1-08-A5-02-FICHE-MEMO',
      titre: 'Fiche mémo : placer de l’argent',
      concepts: [...CONCEPTS_DU_COURS],
    },
    [
      {
        title: 'Intérêts composés',
        description: 'Combien aura-t-on ?',
        back: 'Cₙ = C₀ × (1 + t)ⁿ. Pour 3 %, t = 0,03.',
      },
      {
        title: 'Les intérêts',
        description: 'Combien a-t-on gagné ?',
        back: 'intérêts = Cₙ − C₀.',
      },
      {
        title: 'Une même période',
        description: 'Le taux est annuel, on compte en mois ?',
        back: 'taux mensuel = (1 + taux annuel)^(1/12) − 1. Jamais ÷ 12.',
      },
      {
        title: 'Valeur actuelle',
        description: 'Combien placer aujourd’hui ?',
        back: 'C₀ = Cₙ ÷ (1 + t)ⁿ',
      },
      {
        title: 'Comparer deux sommes',
        description: 'Elles n’arrivent pas à la même date ?',
        back: 'On les ramène à la même date, puis on compare.',
      },
      {
        title: 'Versements réguliers',
        description: 'Quel total juste après le dernier versement ?',
        back: 'Vₙ = a × ((1 + t)ⁿ − 1) ÷ t. a : versement ; n : nombre de versements.',
      },
      {
        title: 'D’un versement au suivant',
        description: 'Comment avancer d’une ligne ?',
        back: 'Vₙ₊₁ = Vₙ × (1 + t) + a',
      },
      {
        title: 'Contrôler',
        description: 'Le résultat est-il possible ?',
        back: 'Total − argent versé. Le dernier versement n’a rien rapporté.',
      },
    ],
  ),
];
