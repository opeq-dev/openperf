<p align="center">
  <a href="https://openperf.app">
    <picture>
      <source media="(prefers-color-scheme: dark)" srcset=".github/assets/openperf-banner-dark.svg">
      <img alt="OpenPerf" src=".github/assets/openperf-banner-light.svg" width="760">
    </picture>
  </a>
</p>

<h1 align="center">OpenPerf</h1>

<p align="center">
  <b>Errors, traces, logs and Web Vitals in one self-hosted app.</b><br>
  One command to install. OpenTelemetry in.
</p>

<p align="center">
  <a href="https://openperf.app">Website</a> ·
  <a href="https://openperf.app/docs">Docs</a> ·
  <a href="https://openperf.app/docs/self-hosting">Self-hosting</a> ·
  <a href="https://openperf.app/docs/sdk">SDK</a> ·
  <a href="CHANGELOG.md">Changelog</a>
</p>

<p align="center">
  <a href="LICENSE"><img alt="License" src="https://img.shields.io/github/license/opeq-dev/openperf"></a>
  <a href="https://www.npmjs.com/package/@openperf/sdk"><img alt="npm" src="https://img.shields.io/npm/v/@openperf/sdk"></a>
  <a href="https://github.com/opeq-dev/openperf/actions/workflows/continuous-integration.yml"><img alt="CI" src="https://github.com/opeq-dev/openperf/actions/workflows/continuous-integration.yml/badge.svg"></a>
  <a href="https://github.com/opeq-dev/openperf/actions/workflows/continuous-integration.yml?query=branch%3Amain"><img alt="Coverage" src="https://github.com/opeq-dev/openperf/raw/badges/coverage.svg"></a>
</p>

## What you get

- **Error tracking.** Grouped by root cause, symbolicated with uploaded source maps, and tied directly to releases.
- **Distributed traces.** End-to-end waterfalls from browser navigation through API handlers and database queries.
- **Structured logs.** Filter by level, environment and project right next to the traces that emitted them.
- **Performance and Web Vitals.** p95 latency, Apdex, slow transactions and real-user LCP, INP and CLS.
- **Releases and alerts.** Compare releases for regressions and route alerts to Slack, Discord, Telegram, Linear or webhooks.
- **MCP for AI agents.** Coding agents get read access to production errors, traces and logs without leaving the editor.

## Install

On a Linux host with Docker and 4 GB RAM, with DNS for the dashboard domain and its `api.`, `ingest.` and `mcp.` subdomains:

```bash
curl -fsSL https://openperf.app/install.sh | sh
```

The setup asks for the domain, HTTPS and sign-in, then starts the stack. See [Self-hosting](https://openperf.app/docs/self-hosting) or the [manual install](https://openperf.app/docs/self-hosting/manual-install).

## Send data

Install `@openperf/sdk` and call `init()` before the app loads:

```js
import { init } from "@openperf/sdk/node";

init({ dsn: "https://opf_…@ingest.example.com" });
```

```bash
node --import ./instrument.mjs app.mjs
```

Already on OpenTelemetry? Point any OTLP exporter at the ingest endpoint: [OpenTelemetry](https://openperf.app/docs/instrument/opentelemetry). Browser and Bun setup are in the [SDK docs](https://openperf.app/docs/sdk).

## Development

A Bun monorepo: NestJS API, ClickHouse for telemetry, PostgreSQL for inventory, React and TanStack Start for the dashboard. Start with [Local development](https://openperf.app/docs/development/local-development) and [Project layout](https://openperf.app/docs/development/project-layout). Before a pull request, run `bun run check` and `bun run test`.

## Security

Report vulnerabilities privately as described in [SECURITY.md](SECURITY.md), not in a public issue.

## License

[Apache License 2.0](LICENSE). Copyright (c) 2026 [OpeqDev](https://opeq.dev). See [NOTICE](NOTICE) for attribution.
