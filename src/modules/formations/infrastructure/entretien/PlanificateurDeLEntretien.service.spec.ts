import {
  DSN_ALLEMAND,
  espionnerSentry,
} from '../../../../../test/helpers/reseau/signalements';
import { figerLHeureAChaqueTest } from '../../../../../test/helpers/temps/horloge';
import {
  heuresDesToursDeChaqueMinute,
  toursLancesParDeuxDepartsCroises,
} from '../../../../../test/helpers/temps/planificateur';
import { EntretienDesSeancesUseCase } from '../../application/seance/effacement/EntretienDesSeances.useCase';
import { PlanificateurDeLEntretienService } from './PlanificateurDeLEntretien.service';

const MAINTENANT = new Date('2026-11-12T10:00:00.000Z');
const TOUR = {
  planificateur: PlanificateurDeLEntretienService,
  travail: EntretienDesSeancesUseCase,
  tache: 'entretien-des-seances',
};

describe('PlanificateurDeLEntretienService', () => {
  figerLHeureAChaqueTest(MAINTENANT);
  const sentry = espionnerSentry(DSN_ALLEMAND);

  it('entretient les séances chaque minute, à l heure courante', async () => {
    expect(
      await heuresDesToursDeChaqueMinute(TOUR, (s) => s.entretenir()),
    ).toEqual([MAINTENANT]);
  });

  it('signale une seule fois un passage où une séance a échoué, sans la nommer', async () => {
    const service = new PlanificateurDeLEntretienService({
      executer: () => Promise.resolve(new RangeError('séance s1')),
    } as unknown as EntretienDesSeancesUseCase);

    await expect(service.entretenir()).rejects.toThrow(RangeError);

    expect(sentry.bruts()).toHaveLength(1);
    expect(sentry.bruts()[0]).not.toContain('séance s1');
    expect(sentry.lus()[0].transaction).toBe(
      'tâche PlanificateurDeLEntretienService.entretenir',
    );
  });

  it('ne lance pas un entretien tant que le précédent n est pas fini', async () => {
    expect(await toursLancesParDeuxDepartsCroises(TOUR)).toBe(1);
  });
});
