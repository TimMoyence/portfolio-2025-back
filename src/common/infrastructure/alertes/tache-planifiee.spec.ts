import {
  CronExpression,
  ScheduleModule,
  SchedulerRegistry,
} from '@nestjs/schedule';
import { Test } from '@nestjs/testing';
import {
  DSN_ALLEMAND,
  espionnerSentry,
} from '../../../../test/helpers/reseau/signalements';
import { silenceNestLogger } from '../../../../test/helpers/http/silence-nest-logger';
import { signaler } from './signalement';
import { TachePlanifiee } from './tache-planifiee';

class Menage {
  lignes = 3;

  @TachePlanifiee(CronExpression.EVERY_DAY_AT_4AM, { name: 'menage' })
  async effacer(): Promise<number> {
    if (this.lignes < 0) throw new RangeError('impossible');
    return Promise.resolve(this.lignes);
  }
}

describe('TachePlanifiee', () => {
  silenceNestLogger(['log', 'warn', 'error']);
  const sentry = espionnerSentry(DSN_ALLEMAND);

  it('garde la valeur rendue et ne signale rien quand la tâche réussit', async () => {
    await expect(new Menage().effacer()).resolves.toBe(3);

    expect(sentry.fetch()).not.toHaveBeenCalled();
  });

  it('reste inscrite au planificateur, qui signale son échec', async () => {
    const module = await Test.createTestingModule({
      imports: [ScheduleModule.forRoot()],
      providers: [Menage],
    }).compile();
    await module.init();
    module.get(Menage).lignes = -1;

    const tache = module.get(SchedulerRegistry).getCronJob('menage');
    await tache.fireOnTick();
    await module.close();

    expect(tache.cronTime.source).toBe(CronExpression.EVERY_DAY_AT_4AM);
    expect(sentry.lus().map(({ transaction }) => transaction)).toEqual([
      'tâche Menage.effacer',
    ]);
  });

  it('un signalement refusé par Sentry ne lève rien', async () => {
    sentry.fetch().mockResolvedValue(new Response('', { status: 429 }));

    expect(() => signaler(new Error('x'), 'GET /articles')).not.toThrow();
    await Promise.resolve();

    expect(sentry.fetch()).toHaveBeenCalledTimes(1);
  });
});
