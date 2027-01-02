import { estUnRobotDeclare } from './robot-declare';

describe('estUnRobotDeclare', () => {
  it.each([
    null,
    '',
    '   ',
    'curl/8.7.1',
    'WhatsApp/2.23.20.0',
    'Mozilla/5.0 (compatible; Googlebot/2.1; +http://www.google.com/bot.html)',
    'Mozilla/5.0 AppleWebKit/537.36 (KHTML, like Gecko; compatible; GPTBot/1.2; +https://openai.com/gptbot)',
    'Mozilla/5.0 (compatible; AhrefsBot/7.0; +http://ahrefs.com/robot/)',
    'Mozilla/5.0 (compatible; SemrushBot; +http://www.semrush.com/bot.html)',
    'ExempleBot',
    'ExempleBot (+https://exemple.fr)',
    'Mozilla/5.0 (compatible; ExempleBot)',
    'Mozilla/5.0 (compatible; archive.org_bot +http://archive.org/details/archive.org_bot)',
    'Mozilla/5.0 (compatible; Baiduspider/2.0)',
    'Exemple-Crawler 1.0',
  ])('reconnaît « %s »', (userAgent) => {
    expect(estUnRobotDeclare(userAgent)).toBe(true);
  });

  it.each([
    'Mozilla/5.0 (Linux; Android 14; Pixel 8) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/130.0.0.0 Mobile Safari/537.36',
    'Mozilla/5.0 (Linux; Android 10; CUBOT X30) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Mobile Safari/537.36',
    'Mozilla/5.0 (Linux; Android 9; CUBOT_X18_Plus) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Mobile Safari/537.36',
    'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/18.0 Safari/605.1.15',
  ])('laisse passer « %s »', (userAgent) => {
    expect(estUnRobotDeclare(userAgent)).toBe(false);
  });
});
