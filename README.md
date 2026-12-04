# OpenPerf

[![Coverage](https://github.com/opeq-dev/openperf/raw/badges/coverage.svg)](https://github.com/opeq-dev/openperf/actions/workflows/continuous-integration.yml?query=branch%3Amain)
[![Code to test ratio](https://github.com/opeq-dev/openperf/raw/badges/ratio.svg)](https://github.com/opeq-dev/openperf/actions/workflows/continuous-integration.yml?query=branch%3Amain)
[![Test execution time](https://github.com/opeq-dev/openperf/raw/badges/time.svg)](https://github.com/opeq-dev/openperf/actions/workflows/continuous-integration.yml?query=branch%3Amain)

Errors, traces, logs and Web Vitals in one self-hosted app. One command to install, OpenTelemetry in.

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="apps/web-corpsite/public/screenshots/error-details-dark.webp">
  <img alt="OpenPerf error details: occurrences chart, symbolicated stack trace and the linked trace waterfall" src="apps/web-corpsite/public/screenshots/error-details-light.webp">
</picture>

- **Installs with one command.** A Docker Compose stack on any Linux host with 4 GB RAM.
- **Speaks OpenTelemetry.** Send OTLP from any language, or use `@openperf/sdk` for Node.js, Bun and the browser.
- **Ready for AI agents.** The built-in MCP server gives coding agents read access to errors, traces and logs.

Documentation: [openperf.app/docs](https://openperf.app/docs). License: Apache 2.0.

## Self-hosting

On a Linux host with Docker, with DNS for the dashboard domain and its `api.`, `ingest.` and `mcp.` subdomains:

```bash
curl -fsSL https://openperf.app/install.sh | sh
```

The setup asks for the domain, HTTPS and sign-in, then starts the stack. The manual install is in [Manual install](apps/web-corpsite/content/docs/self-hosting/manual-install.mdx).

## Sending data

Install `@openperf/sdk` and call `init()` before the app loads. For Node.js, put it in
`instrument.mjs` and pass the DSN of your project:

```js
import { init } from "@openperf/sdk/node";

init({ dsn: "https://opf_…@ingest.example.com" });
```

```bash
node --import ./instrument.mjs app.mjs
```

Browser and Bun setup, the API and OpenTelemetry without the SDK are in [SDK](apps/web-corpsite/content/docs/sdk/index.mdx)
and [OpenTelemetry](<apps/web-corpsite/content/docs/(documentation)/instrument/opentelemetry.mdx>). Releases and source map uploads with the
`openperf` CLI are in [Releases](apps/web-corpsite/content/docs/sdk/releases.mdx).

## Stack

- Bun runtime and workspace tooling
- NestJS with Fastify for the API
- Drizzle ORM `1.0.0-rc.5+` and PostgreSQL for organizations, projects, DSNs, and inventory
- ClickHouse for high-volume telemetry: logs, error events and spans
- React and TanStack Start with a compact coss ui dashboard, server-rendered by a bun SSR server
- Oxlint and Oxfmt for linting and formatting, TypeScript 7, Vite 8 for the web apps, tsdown for the SDK

## Layout

| Path                 | Role                                                                                          |
| -------------------- | --------------------------------------------------------------------------------------------- |
| `apps/api`           | Dashboard HTTP API and auth. Reads PostgreSQL and ClickHouse, serves JSON only.               |
| `apps/api-ingest`    | OTLP ingestion. Queues rows in Redis, drains them into ClickHouse, owns its migrations.       |
| `apps/worker-errors` | Drains the error intake api-ingest queues: symbolicates, groups and stores errors.            |
| `apps/worker-jobs`   | Background jobs on pg-boss: alerts and their delivery, project cleanup, syncs and emails.     |
| `apps/mcp`           | MCP server: gives AI agents access to errors, traces and logs.                                |
| `apps/web`           | Dashboard. Server-rendered by its own bun container; the browser calls the API directly.      |
| `apps/web-corpsite`  | Public site on Fumadocs and TanStack Start: a landing page and the documentation.             |
| `tools/setup`        | `openperf-setup`: installs and upgrades a self-hosted stack with Docker Compose.              |
| `packages/shared`    | Code the browser, the SDK and the server share: attribute keys, enums, vitals, stack parsing. |
| `packages/server`    | Server modules behind subpaths: postgres, clickhouse, otlp, ingest, alerting, and more.       |
| `packages/sdk`       | Published `@openperf/sdk`: the `/node` and `/browser` entry points and the `openperf` CLI.    |
| `packages/deft`      | Design system: React components, theme and tokens. Documented in `apps/web-corpsite`.         |

The API does not serve the dashboard. Each process starts on its own, and each has
its own `.env` file next to it.

## Local development

Run the stores with `docker compose up -d`, then every service from its own terminal:
`bun run dev:api-ingest`, `dev:api`, `dev:worker-errors`, `dev:worker-jobs` and `dev:web`.

The full guide lives in [Local development](<apps/web-corpsite/content/docs/development/(start)/local-development.mdx>),
and every environment variable in [Configuration](apps/web-corpsite/content/docs/self-hosting/configuration.mdx). To browse
the docs site, run `bun run dev:web-corpsite` and open http://localhost:4300.

The stores run from the main checkout only. In a linked worktree, run `bun run wt:setup` instead
of `docker compose`. See [Worktrees](<apps/web-corpsite/content/docs/development/(start)/worktree.mdx>).

The rest of the Development section:

- [Worktrees](<apps/web-corpsite/content/docs/development/(start)/worktree.mdx>): running several checkouts side by side.
- [Project layout](<apps/web-corpsite/content/docs/development/(conventions)/project-layout.mdx>): where code goes.
- [Code style](<apps/web-corpsite/content/docs/development/(conventions)/code-style.mdx>): code and test rules.
- [Frontend](<apps/web-corpsite/content/docs/development/(conventions)/frontend.mdx>): file names and classes in `apps/web`, `apps/web-corpsite` and `packages/deft`.
- [Logging](<apps/web-corpsite/content/docs/development/(conventions)/logging.mdx>): how services log.
- [Nest apps](<apps/web-corpsite/content/docs/development/(apps)/nest-apps.mdx>), [Web apps](<apps/web-corpsite/content/docs/development/(apps)/web-apps.mdx>)
  and [Bun apps](<apps/web-corpsite/content/docs/development/(apps)/bun-apps.mdx>): conventions per app kind.

## Before a pull request

Run `bun run check` and `bun run test`; `bun run check:fix` formats and applies fixes. Run
`bun run test:integration` too when the change touches code it covers. CI runs
`bun run test:coverage` and octocov comments the coverage of the pull request. Commit messages and PR
titles follow `type(scope): summary`, with `feat`, `fix`, `docs`, `chore`, `refactor` or `test`.

## Security

Report vulnerabilities privately as described in [SECURITY.md](SECURITY.md), not in a public issue.

## License

OpenPerf is licensed under the [Apache License 2.0](LICENSE). Copyright (c) 2026 OpeqDev
(https://opeq.dev). See [NOTICE](NOTICE) for attribution; third-party components keep their
own licenses. `@openperf/sdk` bundles some third-party packages into its build; their licenses
ship with it in [THIRD_PARTY_LICENSES.md](packages/sdk/THIRD_PARTY_LICENSES.md).
