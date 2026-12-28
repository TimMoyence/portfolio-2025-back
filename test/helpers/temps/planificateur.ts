import type { Type } from '@nestjs/common';
import {
  CronExpression,
  ScheduleModule,
  SchedulerRegistry,
} from '@nestjs/schedule';
import { Test } from '@nestjs/testing';
import { promesseSuspendue } from './plancher-de-latence';

export interface TourPlanifie<S> {
  readonly planificateur: Type<S>;
  readonly travail: Type<{ executer(maintenant: Date): Promise<unknown> }>;
  readonly tache: string;
}

async function planificateurDemarre<S>(
  tour: TourPlanifie<S>,
  executer: jest.Mock,
) {
  const module = await Test.createTestingModule({
    imports: [ScheduleModule.forRoot()],
    providers: [
      tour.planificateur,
      { provide: tour.travail, useValue: { executer } },
    ],
  }).compile();
  await module.init();
  return {
    module,
    tache: module.get(SchedulerRegistry).getCronJob(tour.tache),
  };
}

export async function heuresDesToursDeChaqueMinute<S>(
  tour: TourPlanifie<S>,
  lancer: (service: S) => Promise<unknown>,
): Promise<unknown[]> {
  const executer = jest.fn().mockResolvedValue(undefined);
  const { module, tache } = await planificateurDemarre(tour, executer);
  await lancer(module.get(tour.planificateur));
  await module.close();
  expect(tache.cronTime.source).toBe(CronExpression.EVERY_MINUTE);
  return executer.mock.calls.flat();
}

export async function toursLancesParDeuxDepartsCroises<S>(
  tour: TourPlanifie<S>,
): Promise<number> {
  const suspendu = promesseSuspendue<void>();
  const executer = jest.fn(() => suspendu.promesse);
  const { module, tache } = await planificateurDemarre(tour, executer);
  const tours = [tache.fireOnTick(), tache.fireOnTick()];
  suspendu.liberer();
  await Promise.all(tours);
  await module.close();
  return executer.mock.calls.length;
}
