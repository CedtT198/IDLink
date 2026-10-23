# IDLink API load tests (k6)

These scripts are load/performance tests, not Jest unit tests. They send read-only requests to the API root (`GET /`) and public subscription catalog (`GET /subscription/catalog`). Do not run stress tests against production or a shared environment without explicit approval.

## Prerequisites

1. Start IDLink API and its required dependencies in a dedicated test environment.
2. Install [k6](https://grafana.com/docs/k6/latest/set-up/install-k6/).
3. Confirm the API is reachable at `http://localhost:3000` (or set `BASE_URL`).

## Profiles

Run these commands from the backend root:

```bash
# Quick smoke run (1 virtual user, 30 seconds)
npm run load:smoke

# Baseline load (up to 5 virtual users, 3 minutes total)
npm run load:baseline

# Progressive stress run (up to 75 virtual users; test environment only)
npm run load:stress
```

For a remote/local alternative URL:

```bash
k6 run -e BASE_URL=http://localhost:3000 -e PROFILE=baseline tests/load/public-api.js
```

## What is measured

- Request count, throughput, response-time percentiles (including p95), and HTTP failures (built into k6).
- `api_duration` and `http_errors` custom metrics.
- Endpoint checks requiring HTTP 200 for both read-only endpoints.

Thresholds are initial guardrails, not universal performance guarantees. Tune them based on the hardware, expected traffic, and measured baseline. A threshold failure means the run missed the configured target; it does not by itself identify the cause.

## Safety and interpretation

- Run against staging or a local test environment, never production by default.
- The stress profile is intentionally bounded at 75 virtual users. Increase it only gradually after reviewing server, database, Redis, and Hydra resource usage.
- These tests measure end-to-end HTTP performance for two public read paths. They do not yet measure authenticated login, OAuth2 redirects, MFA, token refresh, or write operations.
- `GET /subscription/catalog` must be available and return HTTP 200 for the run to pass. If your test environment intentionally disables this route or returns another status, adjust the expected status only after verifying the route's intended behavior.
