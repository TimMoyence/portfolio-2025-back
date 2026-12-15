import { BadRequestException } from '@nestjs/common';
import { lookup as resoudreParRappel, type LookupAddress } from 'dns';
import { lookup } from 'dns/promises';
import { isIP, type LookupFunction } from 'node:net';
import { isBlockedIpAddress } from '../../../../../../common/infrastructure/reseau/adresses-non-publiques';

const BLOCKED_HOSTNAMES = new Set(['localhost', 'metadata']);

const BLOCKED_SUFFIXES = ['.local', '.internal', '.home', '.lan'];

const CIBLE_BLOQUEE = 'Target resolves to a blocked IP range.';

function isBlockedHostname(hostname: string): boolean {
  const normalized = hostname.trim().toLowerCase();
  if (!normalized) return true;
  if (BLOCKED_HOSTNAMES.has(normalized)) return true;
  return BLOCKED_SUFFIXES.some((suffix) => normalized.endsWith(suffix));
}

function sansCrochets(hostname: string): string {
  return hostname.replace(/^\[(.*)\]$/, '$1');
}

function premiereAdresseBloquee(
  adresses: readonly LookupAddress[],
): LookupAddress | undefined {
  return adresses.find(({ address }) => isBlockedIpAddress(address));
}

export const resoudreVersUneAdressePublique: LookupFunction = (
  hostname,
  options,
  rappel,
) => {
  resoudreParRappel(hostname, { ...options, all: true }, (erreur, adresses) => {
    if (erreur) {
      rappel(erreur, '', 0);
      return;
    }
    if (adresses.length === 0 || premiereAdresseBloquee(adresses)) {
      rappel(new Error(CIBLE_BLOQUEE), '', 0);
      return;
    }
    if (options.all) {
      (rappel as unknown as (e: null, a: LookupAddress[]) => void)(
        null,
        adresses,
      );
      return;
    }
    rappel(null, adresses[0].address, adresses[0].family);
  });
};

export async function assertPublicHostname(hostname: string): Promise<void> {
  if (isBlockedHostname(hostname)) {
    throw new BadRequestException('Hostname is not allowed for audit.');
  }

  const hote = sansCrochets(hostname);
  if (isIP(hote) !== 0) {
    if (isBlockedIpAddress(hote)) throw new BadRequestException(CIBLE_BLOQUEE);
    return;
  }

  const records = await lookup(hote, { all: true });
  if (!records.length) {
    throw new BadRequestException('Hostname cannot be resolved.');
  }
  if (premiereAdresseBloquee(records)) {
    throw new BadRequestException(CIBLE_BLOQUEE);
  }
}

export async function assertSafeHttpUrl(target: URL): Promise<void> {
  if (!['http:', 'https:'].includes(target.protocol)) {
    throw new BadRequestException('Only HTTP(S) URLs are allowed.');
  }
  if (target.username || target.password) {
    throw new BadRequestException('URL credentials are not allowed.');
  }
  await assertPublicHostname(target.hostname);
}
