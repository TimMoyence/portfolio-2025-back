import { Logger } from '@nestjs/common';
import { randomUUID } from 'crypto';
import { envString } from '../../../config/environnement/env-readers.util';
import { lireAdresseSentry } from './adresse-sentry';

const DELAI_D_ENVOI_MS = 5000;
const TYPE_INCONNU = 'inconnu';
const NOM_DE_CLASSE = /^[A-Za-z]\w*$/;
const LIGNES_D_APPEL =
  /^ {4}at (?:async )?(?:([^()\n]+) \()?((?:\/|node:|file:)[^()\n]+):(\d+):\d+\)?$/gm;

const logger = new Logger('Signalement');

interface LigneDAppel {
  function: string;
  filename: string;
  lineno: number;
  in_app: boolean;
}

function pileSansMessage({ stack = '', message }: Error): string {
  const [premiereLigne] = stack.split('\n', 1);
  if (NOM_DE_CLASSE.test(premiereLigne)) {
    return stack.slice(premiereLigne.length);
  }
  const debut = message ? premiereLigne.indexOf(message.split('\n', 1)[0]) : -1;
  return debut >= 0 && stack.startsWith(message, debut)
    ? stack.slice(debut + message.length)
    : '';
}

function lignesDAppel(erreur: Error): LigneDAppel[] {
  const appels = [...pileSansMessage(erreur).matchAll(LIGNES_D_APPEL)];
  return appels
    .map(([, fonction = '?', fichier, numero]) => ({
      function: fonction,
      filename: fichier.replace(`${process.cwd()}/`, ''),
      lineno: Number(numero),
      in_app: fichier.startsWith('/') && !fichier.includes('/node_modules/'),
    }))
    .reverse();
}

function exceptionSansMessage(erreur: unknown) {
  const connue = erreur instanceof Error;
  return {
    type:
      connue && NOM_DE_CLASSE.test(erreur.name) ? erreur.name : TYPE_INCONNU,
    stacktrace: { frames: connue ? lignesDAppel(erreur) : [] },
  };
}

export function signaler(erreur: unknown, origine: string): void {
  const sentry = lireAdresseSentry(envString('SENTRY_DSN') ?? '');
  if (!sentry) return;

  const event_id = randomUUID().replaceAll('-', '');
  const signalement = {
    event_id,
    timestamp: new Date().toISOString(),
    platform: 'node',
    level: 'error',
    environment: envString('NODE_ENV') ?? 'development',
    transaction: origine,
    exception: { values: [exceptionSansMessage(erreur)] },
  };

  fetch(sentry.enveloppes, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/x-sentry-envelope',
      'X-Sentry-Auth': `Sentry sentry_version=7, sentry_key=${sentry.cle}`,
    },
    body: [{ event_id }, { type: 'event' }, signalement]
      .map((partie) => JSON.stringify(partie))
      .join('\n'),
    signal: AbortSignal.timeout(DELAI_D_ENVOI_MS),
  }).then(
    ({ ok, status }) => {
      if (!ok) logger.warn(`Sentry refuse le signalement : ${status}`);
    },
    () => logger.warn('Sentry est injoignable, signalement perdu'),
  );
}
