# ResolveNow Release Checklist

## Before release

- [ ] Review the release diff and migration files.
- [ ] Confirm no `.env` files, credentials, build output or test artifacts are tracked.
- [ ] Run `npm run verify` in the frontend repository.
- [ ] Run backend lint, security audit and tests.
- [ ] Build the production frontend and API image.

## Runtime verification

- [ ] Start PostgreSQL and Redis using `docker-compose.prod.yml`.
- [ ] Confirm `/health`, `/ready` and `/metrics`.
- [ ] Run `scripts/smoke-test.ps1`.
- [ ] Run `scripts/perf-smoke.ps1` and `scripts/load-test.js`.
- [ ] Verify authentication, complaint creation, assignment and moderation.
- [ ] Verify Socket.IO updates and notification outbox processing.

## Production controls

- [ ] HTTPS and restrictive CORS are enabled.
- [ ] PostgreSQL backups are enabled and restore-tested.
- [ ] Redis persistence and availability are configured.
- [ ] Uploads use private storage and signed access URLs.
- [ ] Logs, request IDs and error alerts are retained.
