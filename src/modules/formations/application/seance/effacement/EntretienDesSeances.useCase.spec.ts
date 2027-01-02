import {
  buildSessionRecord,
  createMockEntretienDesSeances,
  createMockSessionsRepo,
} from '../../../../../../test/factories/formations/formation.factory';
import { espionnerLesAvertissements } from '../../../../../../test/helpers/depot/avertissements';
import { SessionClosedError } from '../../../domain/errors/FormationErrors';
import type { CloseSessionUseCase } from '../pilotage/CloseSession.useCase';
import { EntretienDesSeancesUseCase } from './EntretienDesSeances.useCase';
import type { RemettreLaSyntheseUseCase } from './RemettreLaSynthese.useCase';

const MAINTENANT = new Date('2026-12-27T20:00:00.000Z');

describe('EntretienDesSeancesUseCase', () => {
  const avertissements = espionnerLesAvertissements();

  const monter = () => {
    const entretien = createMockEntretienDesSeances();
    const sessions = createMockSessionsRepo();
    const clore = jest.fn().mockResolvedValue({ envoi: Promise.resolve() });
    const lancer = jest.fn().mockResolvedValue({ envoi: Promise.resolve() });
    const sut = new EntretienDesSeancesUseCase(
      entretien,
      sessions,
      { clore } as unknown as CloseSessionUseCase,
      { lancer } as unknown as RemettreLaSyntheseUseCase,
    );
    return { entretien, sessions, clore, lancer, sut };
  };

  it('continue après une séance en échec, et la nomme par son seul identifiant', async () => {
    const { entretien, sessions, clore, lancer, sut } = monter();
    entretien.listerLesOubliees.mockResolvedValue([
      { id: 'o1', teacherId: 'f1' },
      { id: 'o2', teacherId: 'f2' },
    ]);
    entretien.listerLesSynthesesDues.mockResolvedValue(['s1', 's2']);
    clore.mockRejectedValueOnce(new Error('déjà close'));
    lancer.mockRejectedValueOnce(new Error('cours absent'));
    sessions.findById.mockImplementation((id) =>
      Promise.resolve(buildSessionRecord({ id })),
    );

    await sut.executer(MAINTENANT);

    expect(clore.mock.calls).toEqual([
      ['o1', 'f1', MAINTENANT],
      ['o2', 'f2', MAINTENANT],
    ]);
    expect(lancer).toHaveBeenCalledTimes(2);
    expect(entretien.effacerLesRemises.mock.calls).toEqual([
      [new Date('2026-12-27T19:45:00.000Z')],
    ]);
    expect(avertissements().mock.calls).toEqual([
      ['Clôture automatique de la séance o1 en échec: déjà close'],
      ['Synthèse de la séance s1 en échec: cours absent'],
    ]);
  });

  it.each([
    ['la clôture', 'listerLesOubliees', [{ id: 'o1', teacherId: 'f1' }]],
    ['la synthèse', 'listerLesSynthesesDues', ['s1']],
  ] as const)(
    'rend l échec de %s après avoir effacé les séances remises',
    async (_cas, liste, dues) => {
      const { entretien, sessions, clore, lancer, sut } = monter();
      const panne = new RangeError('relais coupé');
      entretien[liste].mockResolvedValue(dues as never);
      sessions.findById.mockResolvedValue(buildSessionRecord({ id: 's1' }));
      clore.mockRejectedValue(panne);
      lancer.mockImplementation(() =>
        Promise.resolve({ envoi: Promise.reject(panne) }),
      );

      expect(await sut.executer(MAINTENANT)).toBe(panne);
      expect(entretien.effacerLesRemises.mock.calls).toHaveLength(1);
    },
  );

  it('rend l échec d envoi de la synthèse d une séance que le passage vient de clore', async () => {
    const { entretien, clore, sut } = monter();
    const panne = new RangeError('421 relais');
    const envoi = Promise.reject(panne);
    envoi.catch(() => undefined);
    entretien.listerLesOubliees.mockResolvedValue([
      { id: 'o1', teacherId: 'f1' },
    ]);
    clore.mockResolvedValue({ envoi });

    expect(await sut.executer(MAINTENANT)).toBe(panne);
    expect(entretien.effacerLesRemises.mock.calls).toHaveLength(1);
  });

  it('ne rend aucun échec quand le formateur a clos la séance pendant le passage', async () => {
    const { entretien, clore, sut } = monter();
    entretien.listerLesOubliees.mockResolvedValue([
      { id: 'o1', teacherId: 'f1' },
    ]);
    clore.mockRejectedValue(new SessionClosedError());

    expect(await sut.executer(MAINTENANT)).toBeUndefined();
  });

  it('passe une synthèse dont la séance vient de disparaître', async () => {
    const { entretien, sessions, lancer, sut } = monter();
    entretien.listerLesSynthesesDues.mockResolvedValue(['s1']);
    sessions.findById.mockResolvedValue(null);

    await sut.executer(MAINTENANT);

    expect(lancer).not.toHaveBeenCalled();
    expect(avertissements()).not.toHaveBeenCalled();
  });
});
