import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import {
  mkdirSync,
  mkdtempSync,
  readdirSync,
  readFileSync,
  rmSync,
  utimesSync,
  writeFileSync,
} from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { test } from 'node:test';
import { RACINE } from '../lib/racine.mjs';

const COMPOSE = join(RACINE, 'deploy/compose.yaml');
const JOUR_MS = 24 * 60 * 60 * 1000;

const serviceDuMenage = () => {
  const compose = readFileSync(COMPOSE, 'utf8');
  const bloc = /^ {2}menage-des-copies:\n((?: {4}.*\n|\n)+)/m.exec(
    compose,
  )?.[1];
  assert.ok(bloc, 'aucun service menage-des-copies dans deploy/compose.yaml');
  return bloc;
};

const commandeDuMenage = () => {
  const commande = /^ {6}- \|\n((?: {8}.*\n)+)/m.exec(serviceDuMenage())?.[1];
  assert.ok(commande, 'le ménage ne porte aucune commande');
  return commande.replaceAll(/^ {8}/gm, '');
};

/** @param {Record<string, number>} agesEnJours */
const copiesApresUnPassage = (agesEnJours) => {
  const dossier = mkdtempSync(join(tmpdir(), 'copies-'));
  try {
    const bin = join(dossier, 'bin');
    const copies = join(dossier, 'copies');
    mkdirSync(bin);
    mkdirSync(copies);
    writeFileSync(join(bin, 'sleep'), '#!/bin/sh\nexit 1\n', { mode: 0o755 });
    for (const [nom, age] of Object.entries(agesEnJours)) {
      const chemin = join(copies, nom);
      const pose = new Date(Date.now() - age * JOUR_MS);
      writeFileSync(chemin, 'copie');
      utimesSync(chemin, pose, pose);
    }
    const passage = spawnSync(
      '/bin/sh',
      ['-c', commandeDuMenage().replaceAll('/sauvegardes', copies)],
      {
        encoding: 'utf8',
        timeout: 10_000,
        env: { PATH: `${bin}:${process.env.PATH}` },
      },
    );
    assert.equal(passage.stderr, '');
    assert.equal(passage.signal, null, 'le passage ne rend pas la main');
    return readdirSync(copies).sort((a, b) => a.localeCompare(b));
  } finally {
    rmSync(dossier, { recursive: true, force: true });
  }
};

void test('EFF-4 · une copie complète ne reste pas plus de 7 jours', () => {
  assert.deepEqual(
    copiesApresUnPassage({
      'avant-migrate-jour-0.dump': 0,
      'avant-migrate-jour-5.dump': 5,
      'avant-migrate-jour-7.dump': 7,
      'avant-migrate-jour-60.dump': 60,
      'autre-fichier.sql.gz': 60,
    }),
    [
      'autre-fichier.sql.gz',
      'avant-migrate-jour-0.dump',
      'avant-migrate-jour-5.dump',
    ],
  );
});

void test('EFF-4 · le ménage ne voit que les copies complètes, jamais les sauvegardes quotidiennes', () => {
  const service = serviceDuMenage();

  assert.match(service, /^ {6}- \.\/sauvegardes:\/sauvegardes$/m);
  assert.doesNotMatch(service, /db_backups|db_data/);
  assert.match(service, /^ {4}restart: unless-stopped$/m);
  assert.match(service, /^ {4}network_mode: none$/m);
});
