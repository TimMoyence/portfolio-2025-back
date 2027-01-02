import { DSN_ALLEMAND } from '../../../../test/helpers/reseau/signalements';
import { lireAdresseSentry } from './adresse-sentry';

describe('lireAdresseSentry', () => {
  it('rend l’adresse des enveloppes et la clé publique', () => {
    expect(lireAdresseSentry(DSN_ALLEMAND)).toEqual({
      enveloppes: 'https://o1.ingest.de.sentry.io/api/42/envelope/',
      cle: 'cle-publique',
    });
  });

  it.each(['', 'pas une adresse', `${DSN_ALLEMAND}/projet`])(
    'ne rend rien pour %j',
    (dsn) => {
      expect(lireAdresseSentry(dsn)).toBeUndefined();
    },
  );
});
