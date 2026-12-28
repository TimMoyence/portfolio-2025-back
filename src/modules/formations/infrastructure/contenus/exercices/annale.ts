import { somme } from '../../../../../common/domain/nombres/statistiques';
import type { ContenuDeCours } from '../../../domain/cours/stockage/CoursStocke';
import { ecranV2, puces, type Acte } from '../briques';

type EcranDeQuestions = Extract<
  ContenuDeCours['ecrans'][number],
  { readonly brique: 'questionnaire' }
>;

interface PartieDAnnale {
  readonly titre: string;
  readonly questions: number;
  readonly minutes?: number;
}

interface DecoupeDAnnale {
  readonly sujet: {
    readonly sousTitre: string;
    readonly colonnes: readonly string[];
    readonly lignes: readonly (readonly string[])[];
    readonly note?: string;
  };
  readonly parties: readonly PartieDAnnale[];
  readonly correction: readonly string[];
}

const MINUTES_DE_LECTURE = 1;
const PREMIERE_PARTIE = /^(?<acte>.+-A\d+-)(?<rang>\d+)-CAS-NEUF$/u;

const cleDeColonne = (rang: number): string => `c${rang + 1}`;

export function annaleEnParties(
  annale: EcranDeQuestions,
  { sujet, parties, correction }: DecoupeDAnnale,
): Acte {
  const { acte = '', rang = '' } =
    PREMIERE_PARTIE.exec(annale.screenId)?.groups ?? {};
  const { questions, correctionSurPlace } = annale.proprietes;
  const rangees = somme(parties.map((partie) => partie.questions));
  if (rangees !== questions.length) {
    throw new Error(
      `${annale.screenId} : ${rangees} questions rangées pour ${questions.length}`,
    );
  }
  const renvoi = `${acte}${rang}-SUJET`;
  const minutesDites = somme(parties.map(({ minutes = 0 }) => minutes));
  const ecranDeLaPartie = (
    { titre, questions: nombre, minutes }: PartieDAnnale,
    position: number,
  ): EcranDeQuestions => {
    const debut = somme(
      parties.slice(0, position).map((partie) => partie.questions),
    );
    const posees = questions.slice(debut, debut + nombre);
    const ids = posees.map(({ id }) => id);
    const numero = String(Number(rang) + position + 1).padStart(2, '0');
    const nom = position === 0 ? 'CAS-NEUF' : `PARTIE-${position + 1}`;
    const intitule = `${annale.titre} — ${titre}`;
    return {
      ...annale,
      screenId: `${acte}${numero}-${nom}`,
      titre: intitule,
      dureeMinutes:
        minutes ?? annale.dureeMinutes - MINUTES_DE_LECTURE - minutesDites,
      notes: position === parties.length - 1 ? puces(...correction) : '',
      proprietes: {
        ...annale.proprietes,
        renvoi,
        intitule,
        questions: posees as typeof questions,
        ...(correctionSurPlace === undefined
          ? {}
          : {
              correctionSurPlace: {
                explications: correctionSurPlace.explications.filter(
                  ({ reference }) => ids.includes(reference),
                ) as typeof correctionSurPlace.explications,
              },
            }),
      },
    };
  };
  return [
    ecranV2(
      {
        screenId: renvoi,
        titre: `${annale.titre} — le sujet`,
        diffusion: annale.diffusion,
        dureeMinutes: MINUTES_DE_LECTURE,
        concepts: annale.concepts,
        notes: annale.notes,
      },
      'table',
      {
        title: annale.titre,
        subtitle: sujet.sousTitre,
        columns: sujet.colonnes.map((label, colonne) => ({
          key: cleDeColonne(colonne),
          label,
        })),
        rows: sujet.lignes.map((cellules) =>
          Object.fromEntries(
            cellules.map((cellule, colonne) => [
              cleDeColonne(colonne),
              cellule,
            ]),
          ),
        ),
        ...(sujet.note === undefined ? {} : { note: sujet.note }),
      },
    ),
    ...parties.map(ecranDeLaPartie),
  ];
}
