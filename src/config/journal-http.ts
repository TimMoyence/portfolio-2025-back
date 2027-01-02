import { randomUUID } from 'crypto';
import type { IncomingMessage, ServerResponse } from 'http';
import type { SerializedRequest } from 'pino';
import type { Options } from 'pino-http';
import {
  navigateurConsignable,
  referentConsignable,
} from '../common/domain/liens/provenance';
import {
  CENSURE,
  urlJournalisable,
} from '../common/interfaces/http/requete/url-journalisable';
import { EN_TETE_JETON } from '../modules/formations/interfaces/etudiant/ParticipantToken.service';
import {
  envString,
  estEnProduction,
  type SourceDEnv,
} from './environnement/env-readers.util';
import { cheminDeLApi } from './prefixe-api';

const EN_TETES_SECRETS = [
  'req.headers.authorization',
  `req.headers["${EN_TETE_JETON}"]`,
  'req.headers.cookie',
  'res.headers["set-cookie"]',
];

const EN_TETE_DE_CORRELATION = 'x-request-id';
const IDENTIFIANT_RECEVABLE = /^[A-Za-z0-9._:-]{1,128}$/;

function identifiantDeCorrelation(
  req: IncomingMessage,
  res: ServerResponse,
): string {
  const recu = req.headers[EN_TETE_DE_CORRELATION];
  const identifiant =
    typeof recu === 'string' && IDENTIFIANT_RECEVABLE.test(recu)
      ? recu
      : randomUUID();
  res.setHeader(EN_TETE_DE_CORRELATION, identifiant);
  return identifiant;
}

function estHorsDuJournal({ url = '' }: IncomingMessage): boolean {
  const chemin = url.split('?', 1)[0].toLowerCase().replace(/\/$/, '');
  return (
    url.includes('/health') ||
    chemin === cheminDeLApi('audience/vues').toLowerCase()
  );
}

function enTeteConsignable(
  nom: string,
  valeur: string | null,
): SerializedRequest['headers'] {
  return valeur === null ? {} : { [nom]: valeur };
}

function enTetesJournalisables(
  enTetes: SerializedRequest['headers'],
): SerializedRequest['headers'] {
  const { referer, 'user-agent': navigateur, ...autres } = enTetes;
  return {
    ...autres,
    ...enTeteConsignable(
      'referer',
      typeof referer === 'string'
        ? referentConsignable(urlJournalisable(referer))
        : null,
    ),
    ...enTeteConsignable('user-agent', navigateurConsignable(navigateur)),
  };
}

function requeteJournalisee(req: SerializedRequest): Record<string, unknown> {
  return {
    id: req.id,
    method: req.method,
    url: urlJournalisable(req.url),
    headers: enTetesJournalisables(req.headers),
    remoteAddress: req.remoteAddress,
    remotePort: req.remotePort,
  };
}

export function optionsJournalHttp(source: SourceDEnv = process.env): Options {
  return {
    transport: estEnProduction(source)
      ? undefined
      : {
          target: 'pino-pretty',
          options: { colorize: true, singleLine: true },
        },
    redact: { paths: EN_TETES_SECRETS, censor: CENSURE },
    serializers: { req: requeteJournalisee },
    autoLogging: { ignore: estHorsDuJournal },
    quietReqLogger: true,
    quietResLogger: true,
    customSuccessObject: (req, _res, valeur: Record<string, unknown>) => ({
      req,
      ...valeur,
    }),
    customErrorObject: (
      req,
      _res,
      _erreur,
      valeur: Record<string, unknown>,
    ) => ({ req, ...valeur }),
    genReqId: identifiantDeCorrelation,
    customProps: (req) => ({
      correlationId: req.id,
    }),
    ...(envString('NODE_ENV', source) === 'test' ? { level: 'silent' } : {}),
  };
}
