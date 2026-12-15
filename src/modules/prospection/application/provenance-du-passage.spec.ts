import { Logger } from '@nestjs/common';
import {
  IP_DE_MIOS,
  ipv4,
  mailsEnvoyes,
  monterLaProspection,
  UA_IPHONE,
} from '../../../../test/helpers/prospection/montage-de-la-prospection';
import { appareilDe } from '../domain/appareil';
import { LocalisateurDbIp } from '../infrastructure/LocalisateurDbIp';

const UA_IPAD =
  'Mozilla/5.0 (iPad; CPU OS 17_0 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/17.0 Mobile/15E148 Safari/604.1';
const UA_WINDOWS_CHROME =
  'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36';
const UA_ANDROID_FIREFOX =
  'Mozilla/5.0 (Android 14; Mobile; rv:121.0) Gecko/121.0 Firefox/121.0';
const UA_MAC_EDGE =
  'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36 Edg/120.0.0.0';

describe('PRO-7 provenance du passage', () => {
  describe('appareil', () => {
    it.each([
      [UA_IPHONE, 'mobile · Safari'],
      [UA_IPAD, 'tablette · Safari'],
      [UA_WINDOWS_CHROME, 'ordinateur · Chrome'],
      [UA_ANDROID_FIREFOX, 'mobile · Firefox'],
      [UA_MAC_EDGE, 'ordinateur · Edge'],
      [null, 'ordinateur · inconnu'],
    ])('%s → %s', (ua, attendu) => {
      expect(appareilDe(ua)).toBe(attendu);
    });
  });

  describe('ville', () => {
    const base = {
      get: () => ({ city: { names: { fr: 'Mios', en: 'Mios' } } }),
    };

    it.each([
      [IP_DE_MIOS, 'Mios'],
      [ipv4(10, 0, 0, 5), 'inconnue'],
      [ipv4(192, 168, 1, 2), 'inconnue'],
      [ipv4(172, 16, 4, 2), 'inconnue'],
      ['127.0.0.1', 'inconnue'],
      ['::1', 'inconnue'],
      [null, 'inconnue'],
    ])('%s → %s', (ip, attendu) => {
      expect(new LocalisateurDbIp(base).villeDe(ip)).toBe(attendu);
    });

    it('une IP absente de la base est inconnue', () => {
      expect(
        new LocalisateurDbIp({ get: () => null }).villeDe(IP_DE_MIOS),
      ).toBe('inconnue');
    });

    it('sans base, toute ville est inconnue', () => {
      expect(new LocalisateurDbIp(null).villeDe(IP_DE_MIOS)).toBe('inconnue');
    });
  });

  describe('au passage', () => {
    const montage = monterLaProspection({ depart: 'envoye' });

    it('le mail porte la ville et l appareil, jamais l IP ni le User-Agent', async () => {
      const journal = ['log', 'warn', 'error', 'debug', 'verbose'].map(
        (niveau) => jest.spyOn(Logger.prototype, niveau as 'log'),
      );

      await montage.passer('/p/jve7?s=qr', { ip: IP_DE_MIOS }).expect(302);

      const [mail] = mailsEnvoyes();
      expect(mail.text).toContain('Mios');
      expect(mail.text).toContain('mobile · Safari');
      const traces = JSON.stringify([
        montage.depot.evenements,
        mail,
        journal.map((espion) => espion.mock.calls),
      ]);
      expect(montage.depot.evenements).toEqual([
        expect.objectContaining({ ville: 'Mios', appareil: 'mobile · Safari' }),
      ]);
      expect(traces).not.toContain(IP_DE_MIOS);
      expect(traces).not.toContain('iPhone OS');
      journal.forEach((espion) => espion.mockRestore());
    });
  });
});
