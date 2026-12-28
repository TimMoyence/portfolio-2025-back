import { annaleEnParties } from './annale';
import { corrigeSurPlace, vote } from '../briques';

const question = (id: string) =>
  vote(id, 'suite-arithmetique', true, `Énoncé de ${id}`, 'Juste', [
    ['Faux', 'rang-decale'],
    ['Faux aussi', 'nature-de-suite-confondue'],
  ]);

const ANNALE = corrigeSurPlace(
  {
    screenId: 'B1-06-A4-06-CAS-NEUF',
    titre: 'Annale : l’assurance',
    diffusion: 'seance',
    brique: 'questionnaire',
    dureeMinutes: 12,
    concepts: ['suite-arithmetique'],
    notes: '• En silence.',
    proprietes: {
      intitule: 'Annale : l’assurance',
      regime: 'focus',
      ordre: 'fixe',
      questions: [question('q1'), question('q2'), question('q3')],
    },
  },
  { minutes: 3 },
  [
    ['q1', 'Calcul 1'],
    ['q2', 'Calcul 2'],
    ['q3', 'Calcul 3'],
  ],
);

const DECOUPE = {
  sujet: {
    sousTitre: 'Énoncé officiel.',
    colonnes: ['Le sujet', 'Énoncé'],
    lignes: [['Contexte', 'Le couple compare.']],
  },
  parties: [
    { titre: 'Proposition A', questions: 2, minutes: 6 },
    { titre: 'Le choix', questions: 1 },
  ],
  correction: ['S’arrêter sur le choix.'],
} as const;

describe('annaleEnParties', () => {
  const ecrans = annaleEnParties(ANNALE, DECOUPE);

  it('ouvre sur le sujet seul, puis numérote ses parties à la suite', () => {
    expect(ecrans.map(({ screenId, titre }) => [screenId, titre])).toEqual([
      ['B1-06-A4-06-SUJET', 'Annale : l’assurance — le sujet'],
      ['B1-06-A4-07-CAS-NEUF', 'Annale : l’assurance — Proposition A'],
      ['B1-06-A4-08-PARTIE-2', 'Annale : l’assurance — Le choix'],
    ]);
  });

  it('garde la durée de l’annale : une minute de lecture, le reste à la dernière partie', () => {
    expect(ecrans.map(({ dureeMinutes }) => dureeMinutes)).toEqual([1, 6, 8]);
  });

  it('range chaque question avec son calcul, et joint le sujet à chaque partie', () => {
    const [, ...parties] = ecrans;

    expect(
      parties.map(({ proprietes }) => [
        'renvoi' in proprietes && proprietes.renvoi,
        'questions' in proprietes && proprietes.questions.map(({ id }) => id),
        'correctionSurPlace' in proprietes &&
          proprietes.correctionSurPlace?.explications.map(
            ({ reference }) => reference,
          ),
      ]),
    ).toEqual([
      ['B1-06-A4-06-SUJET', ['q1', 'q2'], ['q1', 'q2']],
      ['B1-06-A4-06-SUJET', ['q3'], ['q3']],
    ]);
  });

  it('écrit le sujet en tableau et sépare les notes de lecture de celles de la correction', () => {
    expect(ecrans[0].proprietes).toMatchObject({
      presentation: {
        renderer: 'table',
        props: {
          subtitle: 'Énoncé officiel.',
          columns: [
            { key: 'c1', label: 'Le sujet' },
            { key: 'c2', label: 'Énoncé' },
          ],
          rows: [{ c1: 'Contexte', c2: 'Le couple compare.' }],
        },
      },
    });
    expect(ecrans.map(({ notes }) => notes)).toEqual([
      '• En silence.',
      '',
      '• S’arrêter sur le choix.',
    ]);
  });

  it('refuse une découpe qui laisse une question de côté', () => {
    expect(() =>
      annaleEnParties(ANNALE, {
        ...DECOUPE,
        parties: [{ titre: 'Proposition A', questions: 2 }],
      }),
    ).toThrow('B1-06-A4-06-CAS-NEUF : 2 questions rangées pour 3');
  });
});
