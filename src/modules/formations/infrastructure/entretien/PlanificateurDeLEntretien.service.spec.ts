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

  it('entretient les séances chaque minute, à l heure courante', async () => {
    expect(
      await heuresDesToursDeChaqueMinute(TOUR, (s) => s.entretenir()),
    ).toEqual([MAINTENANT]);
  });

  it('ne lance pas un entretien tant que le précédent n est pas fini', async () => {
    expect(await toursLancesParDeuxDepartsCroises(TOUR)).toBe(1);
  });
});
