import { figerLHeureAChaqueTest } from '../../../../test/helpers/temps/horloge';
import {
  heuresDesToursDeChaqueMinute,
  toursLancesParDeuxDepartsCroises,
} from '../../../../test/helpers/temps/planificateur';
import { EnvoyerLesDiffusionsDuesUseCase } from '../application/diffusion/EnvoyerLesDiffusionsDues.useCase';
import { PlanificateurDesDiffusionsService } from './PlanificateurDesDiffusions.service';

const MAINTENANT = new Date('2026-11-12T10:00:00.000Z');
const TOUR = {
  planificateur: PlanificateurDesDiffusionsService,
  travail: EnvoyerLesDiffusionsDuesUseCase,
  tache: 'diffusions-dues',
};

describe('PlanificateurDesDiffusionsService', () => {
  figerLHeureAChaqueTest(MAINTENANT);

  it('NL-04 · fait partir chaque minute les diffusions dues a l heure courante', async () => {
    expect(
      await heuresDesToursDeChaqueMinute(TOUR, (s) => s.envoyerLesDues()),
    ).toEqual([MAINTENANT]);
  });

  it('NL-16 · ne lance pas un tour de diffusion tant que le precedent n est pas fini', async () => {
    expect(await toursLancesParDeuxDepartsCroises(TOUR)).toBe(1);
  });
});
