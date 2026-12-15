import { parInstant } from './evenements';

const a = (instant: string) => ({ le: new Date(instant) });

describe('parInstant', () => {
  it('range du plus ancien au plus récent', () => {
    const tries = [
      a('2026-12-15T10:02:00Z'),
      a('2026-12-15T10:00:00Z'),
      a('2026-12-15T10:01:00Z'),
    ].sort(parInstant);

    expect(tries.map(({ le }) => le.toISOString())).toEqual([
      '2026-12-15T10:00:00.000Z',
      '2026-12-15T10:01:00.000Z',
      '2026-12-15T10:02:00.000Z',
    ]);
  });

  it('deux instants égaux valent zéro', () => {
    expect(
      parInstant(a('2026-12-15T10:00:00Z'), a('2026-12-15T10:00:00Z')),
    ).toBe(0);
  });
});
