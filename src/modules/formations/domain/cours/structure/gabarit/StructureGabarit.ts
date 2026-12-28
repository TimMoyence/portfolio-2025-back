import type { Cours, Ecran } from '../../../contrats/cours';
import type { Gabarit } from '../Cours';
import { estInteractif, presentationDe, questionsDe } from '../Cours';
import { correctionsDe } from '../../correction/Corrections';
import type { Manquement } from '../../confidentialite/GardeConfidentialite';

const ECRANS_MAXIMUM_DU_GABARIT: Readonly<Record<Gabarit, number>> = {
  v3: 40,
  b3: 40,
  v4: 28,
  epreuve: 26,
};
const MINUTES_MAXIMUM_DU_GABARIT: Readonly<Record<Gabarit, number>> = {
  v3: 180,
  b3: 180,
  v4: 135,
  epreuve: 121,
};
const BRIQUES_HORS_CYCLE: readonly string[] = [
  'fp-recall',
  'fp-spaced',
  'fp-worked',
];
const BRIQUES_D_EXERCICE_OUVERT: readonly string[] = [
  'fp-escape',
  'fp-challenge',
];

const BRIQUES_QUI_TRAHISSENT_UN_VERDICT: readonly string[] = [
  'fp-escape',
  'fp-spaced',
];

type Temps = 'reflechir' | 'comprendre' | 'exercer';

function estLecon(ecran: Ecran): boolean {
  return presentationDe(ecran)?.renderer === 'lesson';
}

function estExercice(ecran: Ecran): boolean {
  if (BRIQUES_D_EXERCICE_OUVERT.includes(ecran.brique)) {
    return true;
  }
  return (
    !BRIQUES_HORS_CYCLE.includes(ecran.brique) &&
    questionsDe(ecran).some((question) => question.noteCompte)
  );
}

function tempsDe(ecran: Ecran): Temps | null {
  if (estLecon(ecran)) {
    return 'comprendre';
  }
  if (estExercice(ecran)) {
    return 'exercer';
  }
  return estInteractif(ecran) && !BRIQUES_HORS_CYCLE.includes(ecran.brique)
    ? 'reflechir'
    : null;
}

export function controlerBudget(cours: Cours): readonly Manquement[] {
  const gabarit = cours.gabarit ?? 'v3';
  const minutesMaximum = MINUTES_MAXIMUM_DU_GABARIT[gabarit];
  const ecransMaximum = ECRANS_MAXIMUM_DU_GABARIT[gabarit];
  const ecrans = cours.ecrans.length;
  const exces = [
    ...(ecrans > ecransMaximum
      ? [`${ecrans} écrans pour ${ecransMaximum} au plus`]
      : []),
    ...(cours.dureeMinutes > minutesMaximum
      ? [
          `${cours.dureeMinutes} min de travail pour ${minutesMaximum} au plus, pause non comprise`,
        ]
      : []),
  ];
  return exces.map((raison) => ({
    ecran: null,
    raison: `le gabarit ${gabarit} tient une séance : ${raison}.`,
  }));
}

interface EtatDuCycle {
  readonly manquements: readonly Manquement[];
  readonly reflexion: boolean;
  readonly leconSansExercice: string | null;
  readonly lecons: number;
}

function etapeDuCycle(etat: EtatDuCycle, ecran: Ecran): EtatDuCycle {
  switch (tempsDe(ecran)) {
    case 'reflechir':
      return { ...etat, reflexion: true };
    case 'exercer':
      return { ...etat, reflexion: false, leconSansExercice: null };
    case 'comprendre':
      return {
        manquements: etat.reflexion
          ? etat.manquements
          : [
              ...etat.manquements,
              {
                ecran: ecran.id,
                raison: `la trace écrite « ${ecran.id} » arrive sans temps de réflexion depuis le dernier exercice : chaque notion s'ouvre sur une question de réflexion.`,
              },
            ],
        reflexion: etat.reflexion,
        leconSansExercice: etat.leconSansExercice ?? ecran.id,
        lecons: etat.lecons + 1,
      };
    default:
      return etat;
  }
}

export function controlerCycle(cours: Cours): readonly Manquement[] {
  const final = cours.ecrans.reduce<EtatDuCycle>(etapeDuCycle, {
    manquements: [],
    reflexion: false,
    leconSansExercice: null,
    lecons: 0,
  });
  if (final.lecons === 0) {
    return [
      {
        ecran: null,
        raison:
          'le cours v3 ne porte aucune trace écrite (rendu « lesson ») : le temps « comprendre » manque.',
      },
    ];
  }
  return final.leconSansExercice === null
    ? final.manquements
    : [
        ...final.manquements,
        {
          ecran: final.leconSansExercice,
          raison: `la trace écrite « ${final.leconSansExercice} » n'est suivie d'aucun exercice : chaque notion se termine par un temps « s'exercer ».`,
        },
      ];
}

export function controlerTempsDesExercices(
  cours: Cours,
): readonly Manquement[] {
  return cours.ecrans
    .filter(
      (ecran) =>
        estExercice(ecran) &&
        ecran.correctionSurPlace === undefined &&
        correctionsDe(cours, ecran.id).length === 0,
    )
    .map((ecran) => ({
      ecran: ecran.id,
      raison: `l'exercice « ${ecran.id} » n'a aucune correction, ni sur place ni sur un écran qui le suit.`,
    }));
}

export function controlerEpreuve(cours: Cours): readonly Manquement[] {
  return cours.ecrans
    .filter(({ brique }) => BRIQUES_QUI_TRAHISSENT_UN_VERDICT.includes(brique))
    .map(({ id }) => ({
      ecran: id,
      raison: `l'écran « ${id} » laisse deviner un verdict avant la fin : une épreuve ne porte ni énigme ni rappel choisi selon les erreurs.`,
    }));
}

export function controlerMiniSituation(cours: Cours): readonly Manquement[] {
  const rang = cours.ecrans.findLastIndex(
    (ecran) => ecran.brique === 'fp-escape',
  );
  if (rang === -1) {
    return [];
  }
  return cours.ecrans
    .slice(rang + 1)
    .filter(estLecon)
    .map((ecran) => ({
      ecran: ecran.id,
      raison: `la trace écrite « ${ecran.id} » suit la mini-situation : la mini-situation réinvestit, elle n'introduit rien.`,
    }));
}
