import {
  briquesDesProgres,
  envoiDUnCas,
} from '../../../helpers/formations/ateliers/briques-des-progres';
import { progresEnMemoire } from '../../../helpers/formations/ateliers/montage-des-progres';
import { statutsSuccessifs } from '../../../helpers/formations/ateliers/corriges';
import { applicationDesAteliers } from '../../../helpers/formations/ateliers/montage-des-ateliers';
import {
  avancerLaDateDe,
  dateSeuleSimulee,
} from '../../../helpers/temps/horloge';

const FORMATION = 'prompt-grand-public';

describe('PRG-3 · soixante cas refaits par minute au plus', () => {
  dateSeuleSimulee(new Date('2026-12-19T09:00:00.000Z'));
  const { compter, depot } = progresEnMemoire();
  const ateliers = applicationDesAteliers(
    {},
    briquesDesProgres(() => depot),
  );
  const envoyer = envoiDUnCas(ateliers.app);

  const envoisDe = (ip: string, nombre: number): Promise<number[]> =>
    statutsSuccessifs(
      nombre,
      async () => (await envoyer(FORMATION, undefined, ip)).status,
    );

  it('accepte soixante envois, refuse le 61e sans le compter, puis reprend une minute plus tard', async () => {
    const ip = '203.0.113.40';

    expect(new Set(await envoisDe(ip, 60))).toEqual(new Set([204]));
    expect(compter).toHaveBeenCalledTimes(60);

    expect(await envoisDe(ip, 1)).toEqual([429]);
    expect(compter).toHaveBeenCalledTimes(60);

    expect(await envoisDe('203.0.113.41', 1)).toEqual([204]);
    const correction = await ateliers.envoyer(ateliers.corpsValide(), { ip });
    expect(correction.status).toBe(200);

    avancerLaDateDe(60_000);
    expect(await envoisDe(ip, 1)).toEqual([204]);
  });
});
