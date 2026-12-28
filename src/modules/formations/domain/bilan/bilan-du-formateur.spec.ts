import { buildCoursDuContenu } from '../../../../../test/factories/formations/cours/contenus-de-cours.factory';
import { COURS_B1_01 } from '../../../../../test/factories/formations/cours/contenus-publies';
import { tireurSequentiel } from '../../../../../test/factories/formations/cours/cours.factory';
import {
  buildAnswerRecord,
  buildFreeResponseRecord,
  buildParticipantRecord,
  buildQuestionAAgreger,
  buildSessionRecord,
} from '../../../../../test/factories/formations/formation.factory';
import { ESPACE_INSECABLE } from '../../../../common/domain/texte/nettoyage/sans-espaces-typographiques';
import { activitesLibres } from '../cours/diffusion/EcranServi';
import { ouvrirTirages } from '../cours/tirage/OuvertureTirages';
import { tirerEnDetail } from '../cours/tirage/Tirage';
import type { AnswerRecord } from '../reponses/IAnswers.repository';
import { bilanDuFormateur } from './bilan-du-formateur';
import { rapportEnCsv } from './RapportCsv';
import { agregerResultats } from './ResultatsSeance';
import { buildRapportSession } from './SessionReport';

const SECOND_JUSTE = { valeur: 20, correcte: true, misconception: null };
const SECOND_FAUX = { valeur: 40, correcte: false, misconception: null };

const juste = (questionId: string): AnswerRecord =>
  buildAnswerRecord({ questionId, correcte: true });
const fausse = (
  questionId: string,
  secondEssai: AnswerRecord['secondEssai'] = null,
): AnswerRecord =>
  buildAnswerRecord({ questionId, correcte: false, secondEssai });

function bilanDe(ids: readonly string[], answers: readonly AnswerRecord[]) {
  const { questions } = agregerResultats({
    questions: ids.map((id) => buildQuestionAAgreger({ id })),
    answers,
    participants: 4,
  });
  return bilanDuFormateur(
    questions,
    Object.fromEntries(ids.map((id) => [id, `Énoncé de ${id}`])),
  );
}

describe('ESS-3 · ce qui a bloqué d abord', () => {
  it('ouvre sur la question la plus manquée et dit combien se sont repris', () => {
    const { lignes } = bilanDe(
      ['Q0', 'Q1'],
      [
        juste('Q0'),
        juste('Q1'),
        fausse('Q1', SECOND_JUSTE),
        fausse('Q1', SECOND_JUSTE),
        fausse('Q1', SECOND_FAUX),
      ],
    );

    expect(lignes.map(({ questionId }) => questionId)).toEqual(['Q1', 'Q0']);
    expect(lignes[0]).toMatchObject({
      enonce: 'Énoncé de Q1',
      reussite: `25${ESPACE_INSECABLE}% au premier essai, 2 repris`,
      erreurs: '3 étudiants s’y sont trompés',
    });
  });

  it('garde l ordre du cours à égalité', () => {
    const { lignes } = bilanDe(
      ['Q1', 'Q2', 'Q5'],
      [juste('Q1'), juste('Q5'), fausse('Q5'), juste('Q2'), fausse('Q2')],
    );

    expect(lignes.map(({ questionId }) => questionId)).toEqual([
      'Q2',
      'Q5',
      'Q1',
    ]);
  });

  it('range à part une question sans réponse, sans pourcentage', () => {
    const bilan = bilanDe(['Q1', 'Q2'], [fausse('Q1')]);

    expect(bilan.lignes.map(({ questionId }) => questionId)).toEqual(['Q1']);
    expect(bilan.sansReponse).toEqual([
      {
        questionId: 'Q2',
        enonce: 'Énoncé de Q2',
        reussite: 'Sans réponse',
        erreurs: null,
      },
    ]);
  });

  it.each([
    [1, '1 étudiant s’y est trompé'],
    [2, '2 étudiants s’y sont trompés'],
  ])('accorde la phrase pour %i erreur(s)', (nombre, attendue) => {
    const { lignes } = bilanDe(
      ['Q1'],
      Array.from({ length: nombre }, () => fausse('Q1')),
    );

    expect(lignes[0].erreurs).toBe(attendue);
  });

  it('ne parle ni d erreur ni de reprise quand tout est juste', () => {
    const { lignes } = bilanDe(['Q1'], [juste('Q1')]);

    expect(lignes[0]).toMatchObject({
      reussite: `100${ESPACE_INSECABLE}% au premier essai`,
      erreurs: null,
    });
  });
});

describe('ESS-3 · l énoncé remplace l identifiant dans le classeur', () => {
  const cours = buildCoursDuContenu(COURS_B1_01);
  const bareme = ouvrirTirages(cours, tireurSequentiel());
  const { seed } = bareme.tirages[0];
  const participant = buildParticipantRecord({ id: 'p1', seed });
  const [[ecranLibre, [activite]]] = [...activitesLibres(cours)];
  const rapport = buildRapportSession({
    session: buildSessionRecord({ courseSlug: cours.slug, bareme }),
    cours,
    participants: [participant],
    answers: bareme.questions.map(({ id }, rang) =>
      buildAnswerRecord({
        participantId: 'p1',
        questionId: id,
        seed,
        valeur: 40,
        correcte: false,
        secondEssai: rang === 0 ? SECOND_JUSTE : null,
      }),
    ),
    incidents: [],
    reponsesLibres: [
      buildFreeResponseRecord({
        participantId: 'p1',
        screenId: ecranLibre,
        activityId: activite,
      }),
    ],
    avertir: () => undefined,
  });
  const csv = Buffer.from(rapportEnCsv(rapport).contenu).toString('utf8');
  const [entetes, premiere, deuxieme] = csv
    .slice(1)
    .split('\r\n')
    .map((ligne) => ligne.split('";"'));

  it('écrit l énoncé lu par cet étudiant', () => {
    const { enonces } = tirerEnDetail(cours, seed);

    expect(premiere[3]).toBe(
      enonces[bareme.questions[0].id].replaceAll('"', '""'),
    );
  });

  it('n écrit aucun identifiant de question ni d activité', () => {
    const ecrits = [...bareme.questions.map(({ id }) => id), activite].filter(
      (id) => csv.includes(id),
    );

    expect(ecrits).toEqual([]);
  });

  it('garde la première réponse et signale la reprise', () => {
    const rang = entetes[0].split(';').indexOf('second_essai');

    expect({
      premiere: premiere.slice(5, 7),
      reprise: premiere[rang],
      sansReprise: deuxieme[rang],
    }).toEqual({
      premiere: ['40', 'non'],
      reprise: 'repris au second essai',
      sansReprise: '',
    });
  });

  it('ne porte aucune note sur 20', () => {
    expect(csv).toContain('repris au second essai');
    expect(entetes[0]).not.toMatch(/note|\/20/i);
  });
});
