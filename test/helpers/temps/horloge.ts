export function figerLHeureAChaqueTest(maintenant: Date): void {
  beforeEach(() => {
    jest.useFakeTimers({ now: maintenant.getTime() });
  });

  afterEach(() => {
    jest.useRealTimers();
  });
}

export function dateSeuleSimulee(depart: Date): void {
  beforeEach(() => {
    jest.useFakeTimers({
      now: depart.getTime(),
      doNotFake: [
        'hrtime',
        'nextTick',
        'performance',
        'queueMicrotask',
        'setImmediate',
        'clearImmediate',
        'setInterval',
        'clearInterval',
        'setTimeout',
        'clearTimeout',
      ],
    });
  });

  afterEach(() => {
    jest.useRealTimers();
  });
}

export function avancerLaDateDe(dureeMs: number): void {
  jest.setSystemTime(Date.now() + dureeMs);
}

export async function sousUneDureeDe(
  dureeMs: number,
  action: () => Promise<unknown>,
): Promise<void> {
  const debut = 1_000_000n;
  const horloge = jest
    .spyOn(process.hrtime, 'bigint')
    .mockReturnValueOnce(debut)
    .mockReturnValueOnce(debut + BigInt(dureeMs * 1_000_000));
  try {
    await action();
  } finally {
    horloge.mockRestore();
  }
}
