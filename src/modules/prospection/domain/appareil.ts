import { estUnRobotDeclare } from '../../../common/domain/liens/robot-declare';

const NAVIGATEURS: readonly (readonly [RegExp, string])[] = [
  [/Edg(?:A|iOS)?\//, 'Edge'],
  [/OPR\//, 'Opera'],
  [/SamsungBrowser\//, 'Samsung Internet'],
  [/Firefox\/|FxiOS\//, 'Firefox'],
  [/Chrome\/|CriOS\//, 'Chrome'],
  [/Safari\//, 'Safari'],
];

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
  return methode === 'HEAD' || estUnRobotDeclare(userAgent);
}
