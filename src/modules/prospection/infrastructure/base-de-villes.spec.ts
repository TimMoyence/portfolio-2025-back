import { Logger } from '@nestjs/common';
import { LocalisateurDbIp } from './LocalisateurDbIp';
import { ouvrirLaBaseDeVilles } from './base-de-villes';

const IP_PUBLIQUE = [90, 120, 4, 7].join('.');

describe('PRO-14 base de villes DB-IP', () => {
  let avertir: jest.SpyInstance;

  beforeEach(() => {
    avertir = jest.spyOn(Logger.prototype, 'warn').mockImplementation();
  });

  afterEach(() => {
    avertir.mockRestore();
  });

  it('sans DBIP_CITY_MMDB, localise en « inconnue » et le signale', () => {
    const localisateur = new LocalisateurDbIp(ouvrirLaBaseDeVilles({}));

    expect(localisateur.villeDe(IP_PUBLIQUE)).toBe('inconnue');
    expect(avertir).toHaveBeenCalledWith(
      expect.stringContaining('DBIP_CITY_MMDB'),
    );
  });

  it('avec un chemin introuvable, localise en « inconnue » et nomme le chemin', () => {
    const chemin = '/nulle-part/dbip-city-lite.mmdb';

    const localisateur = new LocalisateurDbIp(
      ouvrirLaBaseDeVilles({ DBIP_CITY_MMDB: chemin }),
    );

    expect(localisateur.villeDe(IP_PUBLIQUE)).toBe('inconnue');
    expect(avertir).toHaveBeenCalledWith(expect.stringContaining(chemin));
  });
});
