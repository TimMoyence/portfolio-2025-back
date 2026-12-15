import { existsSync, readFileSync } from 'node:fs';
import { Logger } from '@nestjs/common';
import { type CityResponse, Reader } from 'maxmind';
import {
  envString,
  type SourceDEnv,
} from '../../../config/environnement/env-readers.util';
import type { LecteurDeVilles } from './LocalisateurDbIp';

const VARIABLE = 'DBIP_CITY_MMDB';

export function ouvrirLaBaseDeVilles(
  source: SourceDEnv = process.env,
): LecteurDeVilles | null {
  const logger = new Logger('BaseDeVilles');
  const chemin = envString(VARIABLE, source);
  if (!chemin) {
    logger.warn(`${VARIABLE} absente : villes « inconnue »`);
    return null;
  }
  if (!existsSync(chemin)) {
    logger.warn(`Base de villes introuvable : ${chemin}`);
    return null;
  }
  return new Reader<CityResponse>(readFileSync(chemin));
}
