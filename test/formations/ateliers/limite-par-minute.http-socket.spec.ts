import { IDS_DES_ATELIERS } from '../../factories/ateliers/jugements.factory';
import { applicationDesAteliers } from '../../helpers/formations/ateliers/montage-des-ateliers';
import { avancerLaDateDe, dateSeuleSimulee } from '../../helpers/temps/horloge';

const UNE_MINUTE_MS = 60_000;
const LANGUES = ['fr', 'en'];

describe('ATL-5 · une adresse IP fait 60 envois et 60 demandes d’épreuve par minute', () => {
  dateSeuleSimulee(new Date('2026-12-19T09:00:00.000Z'));
  const { invoke, envoyer, corpsValide, demanderUneEpreuve } =
    applicationDesAteliers();

  const envoisDe = async (ip: string, nombre: number): Promise<number[]> => {
    const statuts: number[] = [];
    for (let rang = 0; rang < nombre; rang += 1) {
      const atelier = IDS_DES_ATELIERS[rang % IDS_DES_ATELIERS.length];
      const langue = LANGUES[rang % LANGUES.length];
      const { status } = await envoyer(corpsValide({ langue }, atelier), {
        atelier,
        ip,
      });
      statuts.push(status);
    }
    return statuts;
  };

  it('corrige deux envois de 30 élèves d’une même connexion, refuse le 61e, puis corrige une minute plus tard', async () => {
    const ip = '203.0.113.10';

    expect(new Set(await envoisDe(ip, 60))).toEqual(new Set([200]));
    expect(invoke).toHaveBeenCalledTimes(60);

    const refus = await envoyer(corpsValide(), { ip });
    expect(refus.status).toBe(429);
    const attente = Number(refus.headers['retry-after']);
    expect(attente).toBeGreaterThan(0);
    expect(attente).toBeLessThanOrEqual(60);
    expect(invoke).toHaveBeenCalledTimes(60);

    avancerLaDateDe(UNE_MINUTE_MS);

    expect(await envoisDe(ip, 1)).toEqual([200]);
  });

  it('laisse une autre connexion envoyer pendant ce temps', async () => {
    await envoisDe('203.0.113.20', 61);

    expect(await envoisDe('203.0.113.21', 1)).toEqual([200]);
  });

  it('sert 60 épreuves par minute, puis refuse la 61e', async () => {
    const ip = '203.0.113.30';
    const statuts: number[] = [];
    for (let rang = 0; rang < 61; rang += 1) {
      statuts.push((await demanderUneEpreuve(undefined, ip)).status);
    }

    expect(new Set(statuts.slice(0, 60))).toEqual(new Set([200]));
    expect(statuts[60]).toBe(429);

    avancerLaDateDe(UNE_MINUTE_MS);

    await demanderUneEpreuve(undefined, ip).expect(200);
  });
});
