set -euo pipefail
umask 077

TRAVAIL="${DEPLOY_PATH:-/opt/portfolio-2025}"
COMPOSE="${DEPLOY_COMPOSE_FILE:-$TRAVAIL/compose.yaml}"
PROJET=portfolio25
ESSAI="$PROJET-essai-restauration"
INSTANT="$(date -u +%Y%m%dT%H%M%SZ)"
ETAPE='préparation'

exec 3>&1 >"$TRAVAIL/sauvegardes/journal-$INSTANT.log" 2>&1

dire() { printf '%s\n' "$1" >&3; }

conclure() {
  CODE=$?
  docker rm -f "$ESSAI" || true
  [ "$CODE" -eq 0 ] || dire "Échec : $ETAPE. Détail sur le serveur, sauvegardes/journal-$INSTANT.log"
  exit "$CODE"
}
trap conclure EXIT

dc() {
  FICHIER="$1"
  shift
  docker compose -p "$PROJET" -f "$FICHIER" --env-file "$TRAVAIL/backend.env" "$@"
}

lister() {
  docker run --rm --network none -v "$1:/liste:ro" busybox:1.37 \
    find /liste -type f -name "$2" -exec stat -c '%y|%s|%n' {} + |
    awk -F'|' '{ n = split($3, p, "/"); printf "%-10s %s %8d octets\n", p[n - 1], substr($1, 1, 16), $2 }' |
    sort >&3
}

BACK_IMAGE="$(docker inspect -f '{{.Config.Image}}' "$PROJET-api-1")"
FRONT_IMAGE="$(docker inspect -f '{{.Config.Image}}' "$PROJET-web-fr-1")"
export BACK_IMAGE FRONT_IMAGE

ETAPE="lecture de l'instant de suppression"
SUPPRIMER_AVANT="${SUPPRIMER_AVANT:-}"
[ -z "$SUPPRIMER_AVANT" ] || printf '%s\n' "$SUPPRIMER_AVANT" | grep -xE '[0-9]{8}T[0-9]{6}Z'

ETAPE='lecture de la nouvelle configuration'
chmod 600 "$TRAVAIL/backend.env"
printf '%s' "$COMPOSE_NEUF" | base64 -d >"$COMPOSE.neuf"
dc "$COMPOSE.neuf" config --quiet

ETAPE='liste des copies présentes'
dire '== Copies quotidiennes avant de commencer'
if docker volume inspect "${PROJET}_db_backups"; then
  lister "${PROJET}_db_backups" '*.sql.gz'
else
  dire 'aucune'
fi
dire '== Copies prises avant migration'
lister "$TRAVAIL/sauvegardes" '*.dump'

ETAPE='installation de la configuration'
cp -p "$COMPOSE" "$COMPOSE.avant-$INSTANT"
cat "$COMPOSE.neuf" >"$COMPOSE"
rm "$COMPOSE.neuf"
dc "$COMPOSE" up -d --no-deps db-backup menage-des-copies

ETAPE='première sauvegarde'
DEBUT="$(date +%s)"
dc "$COMPOSE" exec -T -e BACKUP_KEEP_DAYS=3650 -e BACKUP_KEEP_WEEKS=520 -e BACKUP_KEEP_MONTHS=120 db-backup /backup.sh
NOUVELLE="$(dc "$COMPOSE" exec -T db-backup sh -c 'ls -1t /backups/last/*.sql.gz | grep -v latest | head -1')"
[ "$(dc "$COMPOSE" exec -T db-backup stat -c %Y "$NOUVELLE")" -ge "$DEBUT" ]

ETAPE='contrôle des séances dans la sauvegarde'
EXCLUES="$(dc "$COMPOSE" exec -T db-backup printenv POSTGRES_EXTRA_OPTS | grep -oE 'exclude-table-data=[a-z_]+' | cut -d= -f2 | paste -sd'|' -)"
COPIEES="$(dc "$COMPOSE" exec -T db-backup sh -c "zcat '$NOUVELLE'" | grep -oE '^COPY public\.[a-z_]+' | cut -d. -f2)"
if printf '%s\n' "$COPIEES" | grep -xE "$EXCLUES"; then exit 1; fi
dire "== Sauvegarde faite : aucune ligne de séance, $(printf '%s\n' "$COPIEES" | wc -l | tr -d ' ') autres tables"

ETAPE='restauration dans une base jetable'
ROLE="$(dc "$COMPOSE" exec -T db-backup printenv POSTGRES_USER)"
docker run -d --rm --name "$ESSAI" --network none --memory 512m -e POSTGRES_PASSWORD=jetable postgres:16-alpine
ESSAIS=0
until docker logs "$ESSAI" 2>&1 | grep 'init process complete' &&
  docker exec "$ESSAI" pg_isready -h 127.0.0.1 -U postgres; do
  ESSAIS=$((ESSAIS + 1))
  [ "$ESSAIS" -lt 60 ]
  sleep 1
done
[ "$ROLE" = postgres ] || docker exec "$ESSAI" createuser -U postgres -s "$ROLE"
dc "$COMPOSE" exec -T db-backup sh -c "zcat '$NOUVELLE'" |
  docker exec -i "$ESSAI" psql -q -U postgres -v ON_ERROR_STOP=1
dire '== Sauvegarde restaurée sans erreur'

if [ -n "$SUPPRIMER_AVANT" ]; then
  ETAPE='suppression des anciennes copies'
  SUPPRIMEES=0
  for COPIE_ANCIENNE in "$TRAVAIL"/sauvegardes/avant-migrate-*.dump; do
    PRISE="${COPIE_ANCIENNE##*/avant-migrate-}"
    if [ "${PRISE%%-*}" \< "$SUPPRIMER_AVANT" ] && [ -f "$COPIE_ANCIENNE" ]; then
      rm "$COPIE_ANCIENNE"
      SUPPRIMEES=$((SUPPRIMEES + 1))
    fi
  done
  dire "== $SUPPRIMEES copie$([ "$SUPPRIMEES" -lt 2 ] || echo s) supprimée$([ "$SUPPRIMEES" -lt 2 ] || echo s)"
fi

ETAPE='liste finale'
dire '== Copies prises avant migration à la fin'
lister "$TRAVAIL/sauvegardes" '*.dump'
dire '== Copies quotidiennes à la fin'
lister "${PROJET}_db_backups" '*.sql.gz'
