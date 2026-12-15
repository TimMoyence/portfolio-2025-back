const NAVIGATEURS: readonly (readonly [RegExp, string])[] = [
  [/Edg(?:A|iOS)?\//, 'Edge'],
  [/OPR\//, 'Opera'],
  [/SamsungBrowser\//, 'Samsung Internet'],
  [/Firefox\/|FxiOS\//, 'Firefox'],
  [/Chrome\/|CriOS\//, 'Chrome'],
  [/Safari\//, 'Safari'],
];

const ROBOTS_ET_APERCUS =
  /facebookexternalhit|Facebot|Twitterbot|WhatsApp|TelegramBot|Slackbot|LinkedInBot|Discordbot|SkypeUriPreview|Googlebot|bingbot|Applebot|HeadlessChrome|curl|Wget|python-requests/i;

function formatDe(userAgent: string): string {
  if (/iPad|Tablet/.test(userAgent)) return 'tablette';
  if (/Android/.test(userAgent) && !/Mobile/.test(userAgent)) return 'tablette';
  if (/Mobi|iPhone|Android/.test(userAgent)) return 'mobile';
  return 'ordinateur';
}

export function appareilDe(userAgent: string | null): string {
  const ua = userAgent ?? '';
  const navigateur =
    NAVIGATEURS.find(([motif]) => motif.test(ua))?.[1] ?? 'inconnu';
  return `${formatDe(ua)} · ${navigateur}`;
}

export function estUnApercu(
  methode: string,
  userAgent: string | null,
): boolean {
  return (
    methode === 'HEAD' ||
    !userAgent?.trim() ||
    ROBOTS_ET_APERCUS.test(userAgent)
  );
}
