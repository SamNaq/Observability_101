# Demo Observability & Testability Project

## 1. Overview

This project demonstrates how to combine consumer-driven contract testing with observability-first practices. Two Node.js services (`consumer/` and `provider/`) expose REST APIs, share Pact contracts, and emit Prometheus metrics that feed a Grafana Cloud dashboard. The goal is to show how automated tests, coverage, and real-time telemetry/alerting can work in concert for rapid feedback.

The key elements:

- **Contract Tests:** Pact consumer/provider suites ensure integrations stay correct.
- **Integration Smoke Tests:** Lightweight end-to-end suite that exercises live services.
- **Metrics Pipeline:** Prometheus scrapes services (or custom push), remote-writes to Grafana Cloud.
- **Dashboard & Alerts:** Grafana panels visualize success/failure, coverage, SLIs; alerts trigger on failures.
- **Demo Toggles:** Commands to intentionally fail tests so observability/alerting can be showcased live.

## 2. Directory & File Highlights

| Path | Purpose |
|------|---------|
| `consumer/server.ts` | Express consumer API application. Exposes `createConsumerApp()` and `startServer()` for coverage-friendly testing. |
| `provider/server.ts` | Express provider API; emits business metrics, pact metrics, test coverage gauge via `/internal/metrics/*` routes. |
| `tests/consumer/user-api.consumer.test.ts` | Pact consumer tests that generate contracts and record metrics. |
| `tests/provider/user-api.provider.test.ts` | Pact provider verification; spins up an in-process server when needed and records metrics. |
| `tests/consumer/user-api.routes.test.ts` | Integration tests calling the consumer app (with provider back-end) to drive coverage. |
| `tests/provider/user-routes.test.ts` | Provider route tests for coverage. |
| `tests/provider/user-routes.failures.test.ts` | Demo failure suite enabled via `DEMO_FAIL_PROVIDER=true`. |
| `tests/integration/smoke.test.ts` | API smoke tests; increments `test_runs_total`. |
| `scripts/start-metrics-pusher.js` | Node script to push scraped metrics to Grafana Cloud using remote-write protobuf. |
| `scripts/report-coverage.js` | Reads Jest coverage summaries and posts coverage percentages to provider metrics endpoint. |
| `grafana/dashboards/pact-contract-testing.json` | Grafana dashboard definition with panels for health, coverage, pass rates, and breakdown. |
| `docs/GRAFANA_ALERTS.md` | Walkthrough to configure alerts and trigger demo failures. |
| `docs/TEST_AUTOMATION.md` | Automated workflow explanation, metric interactions, coverage steps. |

## 3. Grafana Dashboard Panels

| Panel | Metric | What it shows | Why it matters |
|-------|--------|---------------|----------------|
| **Overall Health** (donut) | Success ratio of `http_requests_total` | % of HTTP requests returning 2xx over last 5 min | High-level service availability. |
| **Test Status Summary** (table) | Aggregated `http_requests_total` by status | Counts of HTTP status codes | Quick view of error distribution. |
| **SLI – Availability** (stat) | Same success ratio as Overall Health | % success (prominent stat) | SLO-style indicator. |
| **SLI – Latency** (stat) | `histogram_quantile` on `http_request_duration_seconds_bucket` | P95 latency in milliseconds | Performance indicator. |
| **Contracts & Verifications** (table) | `sum(http_requests_total) by (service, method)` | Traffic breakdown by method/service | Helps correlate load with test results. |
| **Smoke Test Outcomes** (donut) | `increase(test_runs_total{suite="smoke"}[1h])` | Count of smoke passes/fails | Shows smoke suite recency & success. |
| **Consumer/Provider Pact Pass Rate** (stats) | Ratio of success to total from `pact_tests_total` | Contract test pass rates for each suite | Surfaces contract stability and failures. |
| **Test Automation Breakdown** (table) | `sum(pact_tests_total) by (test_type, status)` | Count of successes/failures per suite | Drill-down for alerts; track history. |
| **Test Coverage (Lines %)** (table) | `test_coverage_percent{suite,metric="lines"}` | Line coverage per suite | Make coverage visible to the team. |
| **Average Coverage** (stat) | `avg(test_coverage_percent)` | Overall coverage across suites | Quick gauge of coverage health. |

### How metrics feed the panels
- **Pact tests** call `/internal/metrics/pact-tests` with success/failure info; aggregator builds pass-rate stats.
- **Coverage reporter** posts `test_coverage_percent` after each `npm run test:*` script.
- **Smoke suite** increments `test_runs_total` to drive the donut panel.
- **Prometheus** scrapes service & business metrics at `/metrics` endpoints; custom pusher remote-writes to Grafana Cloud.

## 4. Demo Commands

| Command | Purpose |
|---------|---------|
| `npm run dev:provider` | Start provider API locally (required for coverage & metrics). |
| `npm run dev:consumer` | Start consumer API (optional but useful). |
| `npm run metrics:push` | Begin remote-write loop to Grafana Cloud (scrapes the local services). |
| `npm run test:consumer` | Run consumer pact suite + coverage + metrics push. |
| `npm run test:provider` | Run provider pact verification + coverage + metrics. |
| `npm run test:integration` | Run smoke suite (feeds `test_runs_total` and coverage). |
| `npm run test:provider:fail` | Intentional failing test (fires Grafana alert). |

### Demo flow
1. Start services & metrics pusher.
2. Run the suites to populate metrics.
3. Trigger failure command to show alert (Grafana rule on `increase(pact_tests_total{status="failure"}[5m])`).
4. Reset by running the provider suite normally.

## 5. Files & Methods Important for Testability & Observability

### Essential code structure
- **Isolated server factories** (`createConsumerApp`, `startServer`) allow tests to run in-process, enabling accurate coverage and easier assertions.
- **Metrics registration** in `src/utils/metrics.ts` ensures all counters/gauges/histograms are declared in one place.
- **Middleware** (`metricsMiddleware`, `errorHandler`) standardize instrumentation and error reporting.
- **Scripts** for pushing metrics and reporting coverage make observability part of the pipeline.
- **Test suites** are split into contract, integration, route-level, and failure demo to cover behaviour and instrumentation.
- **Configuration** (`prometheus/prometheus-cloud.yml`, `.env`, `.env.cloud`) keeps remote-write endpoints & secrets out of code.
- **Docs** guide others to reproduce automation, coverage, and alerts; crucial for team adoption.

### Helpful practices for automation engineers
1. **Always instrument tests with metrics** so dashboards can reflect test health (pass/fail counters, durations).
2. **Expose coverage metrics** automatically after each test run; surfaces testing debt early.
3. **Provide demo toggles** (env flags, dedicated scripts) to trigger success/failure on demand.
4. **Keep tests fast and focused** (smoke suite) to ensure quick feedback and easier troubleshooting.
5. **Use shared utils** to avoid duplicated instrumentation logic.
6. **Integrate with CI** (GitHub Actions workflow) so the pipeline runs the same instrumentation.
7. **Document everything**: how to run tests, start services, view dashboards, set alerts.

## 6. Minimum Viable Observability + Testability

For automation teams that want the essentials:

1. **Pact or Contract Tests** per consumer/provider pair, with metrics recorded.
2. **Smoke Test** hitting real endpoints, with results logged to Prometheus (success/failure gauge).
3. **Coverage Reporting** automatically aggregated and surfaced on a dashboard.
4. **Metrics Delivery** (e.g., remote-write to Grafana Cloud) plus a basic dashboard.
5. **Alerting** on test failure metrics (even a single simple alert).
6. **Docs/Readme** explaining how to run the above.

Even if full observability isn’t set up, you can start with:
- Recording test pass/fail counts in Prometheus.
- Pushing coverage metrics to a central dashboard.
- Viewing them in Grafana.
- Configuring at least one alert for failures.

This ensures everyone sees the automation status, coverage health, and actionable alerts without digging into logs.

