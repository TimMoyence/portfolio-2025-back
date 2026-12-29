import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import {
  mkdirSync,
  mkdtempSync,
  readdirSync,
  readFileSync,
  rmSync,
  statSync,
  writeFileSync,
} from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { test } from 'node:test';
import { RACINE } from '../lib/racine.mjs';

const SCRIPT = join(RACINE, 'deploy/sauvegarder.sh');
const COMPOSE_NEUF = 'services: neuf\n';
const COMPOSE_ANCIEN = 'services: ancien\n';
const SANS_SEANCE = 'COPY public.users (id, email) FROM stdin;\n';
const AVEC_SEANCE = `${SANS_SEANCE}COPY public.formation_answers (id, valeur) FROM stdin;\n1\tDupont\n`;

const ANCIENNE = 'avant-migrate-20261228T221301Z-abc.dump';
const RECENTE = 'avant-migrate-20261229T070000Z-def.dump';

const FAUX_DOCKER = `#!/bin/sh
printf '%s\\n' "$*" >> "$APPELS"
case "$*" in
  *'printenv POSTGRES_EXTRA_OPTS'*) echo "$OPTIONS" ;;
  *'printenv POSTGRES_USER'*) echo proprietaire ;;
  *'ls -1t'*) echo /backups/last/base-secrete-1.sql.gz ;;
  *'stat -c %Y'*) echo "$DATE_DE_LA_COPIE" ;;
  *zcat*) cat "$COPIE" ;;
  *psql*)
    cat > /dev/null
    [ -z "$ERREUR_PSQL" ] || { echo "$ERREUR_PSQL" >&2; exit 1; }
    ;;
  logs*) echo 'init process complete' ;;
  *find*) echo '2026-12-28 19:08:37.00 +0000|614|/backups/daily/base-secrete-2.sql.gz' ;;
esac
`;

const sauvegarder = ({
  copie = SANS_SEANCE,
  options = '-Z1 --exclude-table-data=formation_answers',
  erreurPsql = '',
  dateDeLaCopie = '99999999999',
  supprimerAvant = '',
} = {}) => {
  const dossier = mkdtempSync(join(tmpdir(), 'sauvegarde-'));
  try {
    const bin = join(dossier, 'bin');
    const travail = join(dossier, 'travail');
    const appels = join(dossier, 'appels');
    mkdirSync(bin);
    mkdirSync(join(travail, 'sauvegardes'), { recursive: true });
    writeFileSync(join(bin, 'docker'), FAUX_DOCKER, { mode: 0o755 });
    writeFileSync(join(travail, 'compose.yaml'), COMPOSE_ANCIEN);
    writeFileSync(join(travail, 'backend.env'), 'SECRET=1\n', { mode: 0o644 });
    for (const nom of [ANCIENNE, RECENTE]) {
      writeFileSync(join(travail, 'sauvegardes', nom), 'copie');
    }
    writeFileSync(join(dossier, 'copie.sql'), copie);
    const { status, stdout, stderr } = spawnSync('/bin/bash', [SCRIPT], {
      encoding: 'utf8',
      timeout: 20_000,
      env: {
        PATH: `${bin}:${process.env.PATH}`,
        DEPLOY_PATH: travail,
        COMPOSE_NEUF: Buffer.from(COMPOSE_NEUF).toString('base64'),
        APPELS: appels,
        COPIE: join(dossier, 'copie.sql'),
        OPTIONS: options,
        ERREUR_PSQL: erreurPsql,
        DATE_DE_LA_COPIE: dateDeLaCopie,
        SUPPRIMER_AVANT: supprimerAvant,
      },
    });
    return {
      status,
      sortie: `${stdout}${stderr}`,
      appels: readFileSync(appels, 'utf8'),
      compose: readFileSync(join(travail, 'compose.yaml'), 'utf8'),
      droits: statSync(join(travail, 'backend.env')).mode & 0o777,
      copies: readdirSync(join(travail, 'sauvegardes')).filter((nom) =>
        nom.endsWith('.dump'),
      ),
      anciens: readdirSync(travail)
        .filter((nom) => nom.startsWith('compose.yaml.avant-'))
        .map((nom) => readFileSync(join(travail, nom), 'utf8')),
    };
  } finally {
    rmSync(dossier, { recursive: true, force: true });
  }
};

void test('la sauvegarde à la demande installe la configuration, garde l ancienne et vérifie la copie', () => {
  const { status, sortie, appels, compose, anciens, copies, droits } =
    sauvegarder();

  assert.equal(status, 0, sortie);
  assert.equal(compose, COMPOSE_NEUF);
  assert.deepEqual(anciens, [COMPOSE_ANCIEN]);
  assert.match(sortie, /aucune ligne de séance/);
  assert.match(sortie, /restaurée sans erreur/);
  assert.match(sortie, /daily +2026-12-28 19:08 +614 octets/);
  assert.match(appels, /up -d --no-deps db-backup menage-des-copies\n/);
  assert.deepEqual(copies, [ANCIENNE, RECENTE]);
  assert.equal(droits, 0o600);
});

void test('la sauvegarde à la demande ne supprime que les copies antérieures à l instant donné', () => {
  const { status, sortie, copies } = sauvegarder({
    supprimerAvant: '20261228T221400Z',
  });

  assert.equal(status, 0, sortie);
  assert.deepEqual(copies, [RECENTE]);
  assert.match(sortie, /1 copie supprimée/);
});

void test('la sauvegarde à la demande ne supprime rien si la sauvegarde neuve n est pas restaurée', () => {
  const { status, copies } = sauvegarder({
    supprimerAvant: '20261228T221400Z',
    erreurPsql: 'ERROR',
  });

  assert.notEqual(status, 0);
  assert.deepEqual(copies, [ANCIENNE, RECENTE]);
});

for (const [cas, entree] of /** @type {const} */ ([
  ['la copie porte des séances', { copie: AVEC_SEANCE }],
  ['la copie ne porte aucune donnée', { copie: '' }],
  ['aucune table de séance n est exclue', { options: '-Z1' }],
  ['la copie date d avant la demande', { dateDeLaCopie: '1' }],
  ['l instant de suppression est mal écrit', { supprimerAvant: '2026-12-28' }],
  [
    'la restauration échoue',
    { erreurPsql: 'DETAIL: Key (email)=(eleve@exemple.fr) already exists.' },
  ],
])) {
  void test(`la sauvegarde à la demande échoue quand ${cas}`, () => {
    const { status, sortie } = sauvegarder(entree);

    assert.notEqual(status, 0, sortie);
    assert.match(sortie, /Échec/);
    assert.doesNotMatch(sortie, /Dupont|eleve@exemple|base-secrete/);
  });
}

void test('le journal public ne nomme jamais la base', () => {
  assert.doesNotMatch(sauvegarder().sortie, /base-secrete|proprietaire/);
});
