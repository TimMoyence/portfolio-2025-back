# livrer — portfolio-2025-back

## Open

- Branche de travail ouverte depuis `origin/master` (branche par défaut), jamais depuis une branche `fix/*` en cours.
- Dossier des task lists : `/Users/moyence/Desktop/all/dev/perso/portfolio/`, hors du dépôt.
- Les imports entre `interfaces`, `application`, `domain` et `infrastructure` sont jugés par `src/runtime/dependency-rules.spec.ts` ; le module `src/modules/contacts/` est le modèle de découpage.

## Case loop

- Test ciblé : `pnpm exec jest {test}`.
- Lint ciblé : `pnpm exec eslint {test}` et les fichiers de production touchés.
- Typecheck : `pnpm exec tsc -p tsconfig.json --noEmit`.
- Un DTO qui change régénère `openapi.json` par `pnpm openapi` dans le même commit ; `test/socle/http/openapi-contract.e2e.spec.ts` le juge.
- Une table neuve passe par `pnpm migration:new --name=NomEnCamelCase`, base de dev démarrée.

## Final pass and breaker

- `pnpm openapi:check`, `pnpm run guard:comments`, `pnpm run quality:knip`, `pnpm run quality:cpd` et `pnpm run quality:cpd:tests` passent sur le lot.
- Une route neuve est couverte par `pnpm test:e2e:http`.

## Commit and long passages

- pre-commit : `pnpm exec lint-staged` (eslint --fix et prettier sur les fichiers indexés).
- pre-push : `pnpm run pre-push:check` (lint, format, typecheck, openapi, cpd, knip, gardes, jest --runInBand).
- La CI `.github/workflows/ci.yml` joue en plus `pnpm test:e2e`, `pnpm test:e2e:http` et `pnpm test:integration:db:local` (Docker, projet `portfolio2025-dbint`) : à jouer en arrière-plan avant le push quand le lot touche une route ou la base.
