import { AudienceEnMemoire } from '../../../../test/helpers/audience/audience-en-memoire';
import type { TotauxDuSite } from '../domain/ports';
import { LireLAudienceUseCase } from './LireLAudience.useCase';

const LE_8_JANVIER = new Date('2027-01-08T10:00:00.000Z');
const AUCUN: TotauxDuSite = { diagnostics: 0, messages: 0, inscriptions: 0 };

describe('AUD-3 · le bilan de l’audience', () => {
  const monter = (totaux: TotauxDuSite = AUCUN) => {
    const audience = new AudienceEnMemoire();
    const depuis = jest.fn().mockResolvedValue(totaux);
    return {
      audience,
      depuis,
      sut: new LireLAudienceUseCase(audience, { depuis }),
    };
  };

  it('rend trente jours à zéro sans visite', async () => {
    const bilan = await monter().sut.executer(30, LE_8_JANVIER);

    expect(bilan.parJour).toHaveLength(30);
    expect(bilan.parJour.every(({ vues }) => vues === 0)).toBe(true);
    expect(bilan).toMatchObject({
      periode: 30,
      vues: 0,
      parPage: [],
      parOrigine: [],
      ...AUCUN,
    });
  });

  it('va du 2 au 8 janvier, et compte les totaux depuis le 2 janvier à minuit, heure de Paris', async () => {
    const { depuis, sut } = monter({
      diagnostics: 1,
      messages: 3,
      inscriptions: 2,
    });

    const bilan = await sut.executer(7, LE_8_JANVIER);

    expect(bilan.parJour.map(({ jour }) => jour)).toEqual([
      '2027-01-02',
      '2027-01-03',
      '2027-01-04',
      '2027-01-05',
      '2027-01-06',
      '2027-01-07',
      '2027-01-08',
    ]);
    expect(depuis).toHaveBeenCalledWith(new Date('2027-01-01T23:00:00.000Z'));
    expect(bilan).toMatchObject({
      diagnostics: 1,
      messages: 3,
      inscriptions: 2,
    });
  });

  it('additionne par jour, par page et par origine, du plus grand au plus petit puis par ordre alphabétique', async () => {
    const { audience, sut } = monter();
    const ligne = (
      jour: string,
      page: string,
      origine: string,
      nombre: number,
    ) => ({
      jour: `2027-01-0${jour}`,
      page,
      origine,
      nombre,
    });
    audience.compteurs = [
      ligne('1', '/offer', 'google.com', 50),
      ligne('7', '/offer', 'google.com', 1),
      ligne('7', '/contact', 'direct', 2),
      ligne('8', '/', 'bing.com', 1),
      ligne('8', '/offer', 'direct', 1),
    ];

    const bilan = await sut.executer(7, LE_8_JANVIER);

    expect(bilan.vues).toBe(5);
    expect(bilan.parJour.slice(-3)).toEqual([
      { jour: '2027-01-06', vues: 0 },
      { jour: '2027-01-07', vues: 3 },
      { jour: '2027-01-08', vues: 2 },
    ]);
    expect(bilan.parPage).toEqual([
      { page: '/contact', vues: 2 },
      { page: '/offer', vues: 2 },
      { page: '/', vues: 1 },
    ]);
    expect(bilan.parOrigine).toEqual([
      { origine: 'direct', vues: 3 },
      { origine: 'bing.com', vues: 1 },
      { origine: 'google.com', vues: 1 },
    ]);
  });
});
