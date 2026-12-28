import { buildCoursDeTest } from '../../../../../../test/factories/formations/cours/cours.factory';
import { COURS_SERVIS_ET_BAREMES } from '../../../../../../test/factories/formations/votes-des-cours-servis.factory';
import type { PilotageEcran } from '../../contrats/pilotage';
import { findQuestion } from '../../notation/Bareme';
import {
  explicationsRevelees,
  notationServieDe,
  questionCorrigee,
  retenuJusquALaCorrection,
} from '../diffusion/EcranServi';
import { questionsDe } from '../structure/Cours';
import { controlerEpreuve } from '../structure/gabarit/StructureGabarit';
import { avecLaRelanceDuPiege } from './RetourEtudiant';

const [{ cours, bareme }] = COURS_SERVIS_ET_BAREMES.filter(
  ({ cours: servi }) => servi.gabarit === 'epreuve',
);
const PARTIES = cours.ecrans.filter((ecran) => questionsDe(ecran).length > 0);
const [PARTIE_A] = PARTIES;
const [PREMIERE, DEUXIEME] = questionsDe(PARTIE_A);
const UNE_CORRIGEE = { [PARTIE_A.id]: { explicationsDevoilees: 1 } };

describe('B112-1 · les questions corrigées une à une', () => {
  it('révèle les explications dans l’ordre, puis toutes avec l’écran', () => {
    const toutes = PARTIE_A.correctionSurPlace?.explications ?? [];

    expect(explicationsRevelees(PARTIE_A, undefined)).toEqual([]);
    expect(
      explicationsRevelees(PARTIE_A, { explicationsDevoilees: 1 }),
    ).toEqual(toutes.slice(0, 1));
    expect(explicationsRevelees(PARTIE_A, { revele: true })).toEqual(toutes);
  });

  it('ne tient pour corrigée que la question dont l’explication est montrée', () => {
    expect(questionCorrigee(UNE_CORRIGEE, PARTIE_A, PREMIERE.id)).toBe(true);
    expect(questionCorrigee(UNE_CORRIGEE, PARTIE_A, DEUXIEME.id)).toBe(false);
    expect(questionCorrigee({}, PARTIE_A, PREMIERE.id)).toBe(false);
  });

  it('retient score et détails avec le verdict', () => {
    const notation = {
      correcte: false,
      misconception: null,
      score: 0.5,
      details: [],
    };
    const servie = (questionId: string) =>
      notationServieDe(
        { etat: 'en_cours', pilotageEcrans: UNE_CORRIGEE },
        cours,
        findQuestion(bareme, questionId),
        notation,
      );

    expect(servie(PREMIERE.id)).toMatchObject({
      correcte: false,
      score: 0.5,
      details: [],
    });
    expect(servie(DEUXIEME.id)).toMatchObject({
      correcte: null,
      score: null,
      details: null,
    });
  });
});

describe('B112-1 · les écrans gardés pour après l’épreuve', () => {
  const retenus = (
    pilotageEcrans: Readonly<Record<string, PilotageEcran>>,
    {
      etat = 'en_cours',
      modeRythme = 'libre',
    }: {
      etat?: 'en_cours' | 'terminee';
      modeRythme?: 'libre' | 'pilote';
    } = {},
  ) =>
    cours.ecrans.filter((_ecran, rang) =>
      retenuJusquALaCorrection(
        { etat, modeRythme, pilotageEcrans },
        cours,
        rang,
      ),
    ).length;
  const reveles = (nombre: number) =>
    Object.fromEntries(
      PARTIES.slice(0, nombre).map(({ id }) => [id, { revele: true }]),
    );

  it('les retient en rythme libre jusqu’à la dernière partie révélée ou la fin', () => {
    expect(retenus({})).toBe(6);
    expect(retenus(reveles(PARTIES.length - 1))).toBe(6);
    expect(retenus(reveles(PARTIES.length))).toBe(0);
    expect(retenus({}, { etat: 'terminee' })).toBe(0);
    expect(retenus({}, { modeRythme: 'pilote' })).toBe(0);
  });

  it('ne retient rien dans un autre cours', () => {
    const autre = buildCoursDeTest();
    const seance = {
      etat: 'en_cours',
      modeRythme: 'libre',
      pilotageEcrans: {},
    } as const;

    expect(
      autre.ecrans.some((_ecran, rang) =>
        retenuJusquALaCorrection(seance, autre, rang),
      ),
    ).toBe(false);
  });
});

describe('B112-1 · la relance et la forme de l’épreuve', () => {
  const relance = (valeur: number, libelleConfusion: string | null) =>
    avecLaRelanceDuPiege(
      { bareme },
      cours,
      { questionId: 'b1-12-b-sortie', valeur, seed: bareme.tirages[0].seed },
      { libelleConfusion },
    ).libelleConfusion;

  it('préfère la relance propre au piège, garde la générique à défaut et ne dit rien d’un verdict retenu', () => {
    expect(relance(2020, 'Générique')).toContain('U vaut 92 ou plus');
    expect(relance(1, 'Générique')).toBe('Générique');
    expect(relance(2020, null)).toBeNull();
  });

  it('refuse les écrans qui trahissent un verdict', () => {
    const [premier, ...suite] = cours.ecrans;
    const trahi = { ...premier, brique: 'fp-spaced' } as typeof premier;

    expect(controlerEpreuve(cours)).toEqual([]);
    expect(
      controlerEpreuve({ ...cours, ecrans: [trahi, ...suite] }),
    ).toMatchObject([{ ecran: premier.id }]);
  });
});
