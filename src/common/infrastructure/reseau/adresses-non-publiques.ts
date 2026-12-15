import { BlockList, isIP } from 'node:net';

/* eslint-disable sonarjs/no-hardcoded-ip -- plages reservees de l'IANA : valeurs de la liste de blocage SSRF elle-meme */
const PLAGES_NON_PUBLIQUES: ReadonlyArray<
  readonly [string, number, 'ipv4' | 'ipv6']
> = [
  ['0.0.0.0', 8, 'ipv4'],
  ['10.0.0.0', 8, 'ipv4'],
  ['100.64.0.0', 10, 'ipv4'],
  ['127.0.0.0', 8, 'ipv4'],
  ['169.254.0.0', 16, 'ipv4'],
  ['172.16.0.0', 12, 'ipv4'],
  ['192.0.0.0', 24, 'ipv4'],
  ['192.0.2.0', 24, 'ipv4'],
  ['192.88.99.0', 24, 'ipv4'],
  ['192.168.0.0', 16, 'ipv4'],
  ['198.18.0.0', 15, 'ipv4'],
  ['198.51.100.0', 24, 'ipv4'],
  ['203.0.113.0', 24, 'ipv4'],
  ['224.0.0.0', 3, 'ipv4'],
  ['::', 96, 'ipv6'],
  ['64:ff9b::', 96, 'ipv6'],
  ['64:ff9b:1::', 48, 'ipv6'],
  ['100::', 64, 'ipv6'],
  ['2001::', 23, 'ipv6'],
  ['2001:db8::', 32, 'ipv6'],
  ['2002::', 16, 'ipv6'],
  ['fc00::', 7, 'ipv6'],
  ['fe80::', 10, 'ipv6'],
  ['ff00::', 8, 'ipv6'],
];
/* eslint-enable sonarjs/no-hardcoded-ip */

const ADRESSES_NON_PUBLIQUES = PLAGES_NON_PUBLIQUES.reduce(
  (liste, [reseau, prefixe, famille]) => {
    liste.addSubnet(reseau, prefixe, famille);
    return liste;
  },
  new BlockList(),
);

export function isBlockedIpAddress(ip: string): boolean {
  const kind = isIP(ip);
  if (kind === 0) return true;
  return ADRESSES_NON_PUBLIQUES.check(ip, kind === 4 ? 'ipv4' : 'ipv6');
}
