# IDLink backend — unit tests

## Run

```bash
npm run test:unit
npm run test:ci
```

`test:ci` runs Jest serially and writes coverage in `coverage/` (HTML report at `coverage/index.html`, LCOV at `coverage/lcov.info`, plus a terminal summary). Coverage is collected from implementation TypeScript files while excluding specs, Nest modules, schema declarations, DTOs, decorators, interfaces and types.

## Test areas currently covered

- Root API health response.
- Hydra introspection helpers: Bearer header parsing, missing subject, claim mapping, inactive tokens and upstream errors.
- Hydra dual introspection guard: developer success, public fallback, invalid token and missing credentials.
- Roles guard: open routes, developer bypass, matching/missing roles and forbidden access.
- Tenant guard: opt-out metadata, absent actor/context, malformed UUID, tenant membership, denial for cross-tenant access, fail-closed end-user behavior and custom/header tenant sources.
- Application type service: populated/empty result and database failure.
- External provider service: empty and populated searches, trimming, wildcard-containing input and database failure.
- Roles service: tenant ownership, role creation/audit, missing/cross-tenant application, duplicate and unexpected database errors, role lookup and delete-not-found.
- Users service: successful creation/audit, duplicate email, unexpected failure, lookup misses, pagination cap/metadata, tenant lookup and membership.
- Refresh-token service: create, lookup hit/miss, update and delete.
- Redis session store: JSON serialization, TTL, missing values, atomic GETDEL, deletion, shutdown and corrupt JSON.
- Rate-limit presets: positive values and stricter login settings.

## Important limits

These are isolated unit tests; they mock database queries, Redis and Hydra. They do not prove PostgreSQL constraints, actual Redis TTL behavior, OAuth2/PKCE end-to-end flows, HTTP middleware behavior or deployment configuration. The suite is not yet exhaustive across every service/controller in `src/`. Use the coverage report to identify untested branches, then add targeted specs for OAuth consent/login/token exchange, password reset, email verification, MFA/OTP, external-provider callbacks, application credentials, refresh-token rotation/revocation, and every tenant-scoped CRUD endpoint. Security-critical behavior should also receive integration/e2e tests against disposable services.
