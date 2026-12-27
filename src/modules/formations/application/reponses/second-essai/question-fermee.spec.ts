import { DomainValidationError } from '../../../../../common/domain/errors/DomainValidationError';
import {
  buildSessionRecord,
  buildVoteBareme,
} from '../../../../../../test/factories/formations/formation.factory';
import { SaisieNonNumeriqueError } from '../../../domain/errors/FormationErrors';
import { NE_SAIT_PAS } from '../../../domain/notation/GradingCore';
import {
  noterLaSaisie,
  questionFermee,
  solutionDuPoste,
} from './question-fermee';

const numerique = {
  id: 'Q',
  type: 'numeric',
  concept: 'proportion',
  tolerance: { type: 'absolue', valeur: 0 },
  noteCompte: true,
} as const;
const vote = { ...numerique, type: 'vote' } as const;
const SOLUTION = { valeur: 20, pieges: [] };

describe('noterLaSaisie', () => {
  it.each([
    [20, 20, true],
    ['20,0', 20, true],
    [0, 0, false],
    [NE_SAIT_PAS, NE_SAIT_PAS, false],
  ])('lit %p comme %p', (saisie, valeur, correcte) => {
    expect(noterLaSaisie(numerique, SOLUTION, saisie)).toMatchObject({
      valeur,
      verdict: { correcte },
    });
  });

  it.each(['', 'vingt'])('refuse la saisie illisible %p', (saisie) => {
    expect(() => noterLaSaisie(numerique, SOLUTION, saisie)).toThrow(
      SaisieNonNumeriqueError,
    );
  });

  it('refuse une option absente du vote', () => {
    expect(() => noterLaSaisie(vote, { valeur: 'a', pieges: [] }, 'z')).toThrow(
      DomainValidationError,
    );
  });
});

describe('questionFermee et solutionDuPoste', () => {
  const session = buildSessionRecord({ bareme: buildVoteBareme([]) });

  it('refusent une question absente du barème', () => {
    expect(() => questionFermee(session, 'Q-ABSENTE')).toThrow(
      DomainValidationError,
    );
    expect(() => solutionDuPoste(session, 1, 'Q-ABSENTE')).toThrow(
      DomainValidationError,
    );
  });
});
