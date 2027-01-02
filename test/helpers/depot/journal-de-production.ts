import type { DynamicModule } from '@nestjs/common';
import { LoggerModule } from 'nestjs-pino';
import type { Writable } from 'node:stream';
import { optionsJournalHttp } from '../../../src/config/journal-http';
import {
  EVENEMENT_LIGNE,
  fluxDeJournal,
  type LigneEcrite,
} from './flux-de-journal';

export const moduleDuJournal = (flux: Writable): DynamicModule =>
  LoggerModule.forRoot({
    pinoHttp: [optionsJournalHttp({ NODE_ENV: 'production' }), flux],
  });

export function journalDeProduction(): {
  lignes: string[];
  module: () => DynamicModule;
} {
  const flux = fluxDeJournal();
  const lignes: string[] = [];
  flux.on(EVENEMENT_LIGNE, ({ brute }: LigneEcrite) => lignes.push(brute));
  return { lignes, module: () => moduleDuJournal(flux) };
}
