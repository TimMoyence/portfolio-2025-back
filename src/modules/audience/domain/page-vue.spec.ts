import { origineDe, pageSansLangue } from './page-vue';

describe('pageSansLangue', () => {
  it.each([
    ['/fr/offer', '/offer'],
    ['/en/offer', '/offer'],
    ['/fr', '/'],
    ['/en/', '/'],
    ['/', '/'],
    ['/offer/?utm_source=x#prix', '/offer'],
    ['/fr#avis', '/'],
    ['/france', '/france'],
  ])('%s s’écrit %s', (adresse, page) => {
    expect(pageSansLangue(adresse)).toBe(page);
  });
});

describe('origineDe', () => {
  const SITE = 'https://asilidesign.fr';

  it.each([
    ['https://www.google.com/', 'google.com'],
    ['https://google.com/search?q=secret', 'google.com'],
    ['https://Exemple.FR:8080/page', 'exemple.fr'],
    ['https://www.asilidesign.fr/fr', 'direct'],
    ['https://asilidesign.fr/fr/offer', 'direct'],
    ['android-app://com.google.android.gm', 'direct'],
    ['https://82.64.10.20/', 'direct'],
    ['https://192.168.1.20:5000/x', 'direct'],
    ['https://[2001:db8::1]/', 'direct'],
    ['https://www./', 'direct'],
    ['https://www.de/', 'www.de'],
    ['https://www.exemple.fr./', 'exemple.fr'],
    ['https://1.fr/', '1.fr'],
    ['???', 'direct'],
    ['', 'direct'],
    [undefined, 'direct'],
  ])('%s donne %s', (referent, origine) => {
    expect(origineDe(referent, SITE)).toBe(origine);
  });
});
