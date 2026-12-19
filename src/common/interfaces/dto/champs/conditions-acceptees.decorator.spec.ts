import { champsRefuses } from '../../../../../test/helpers/http/validation-pipe';
import { VersionDesConditions } from './conditions-acceptees.decorator';

class ConsentementTemoin {
  @VersionDesConditions()
  termsVersion: string;
}

describe('conditions acceptees', () => {
  it('accepte une version', () => {
    expect(
      champsRefuses(ConsentementTemoin, { termsVersion: '2026-04-10' }),
    ).toEqual([]);
  });

  it('refuse une version de plus de 50 caracteres', () => {
    expect(
      champsRefuses(ConsentementTemoin, { termsVersion: 'v'.repeat(51) }),
    ).toEqual(['termsVersion']);
  });
});
