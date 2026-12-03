# openperf-setup

The installer of a self-hosted [OpenPerf](https://openperf.app). One binary that carries the
Compose files: it checks the host, asks three questions, writes the stack and starts it.

```bash
curl -fsSL https://openperf.app/install.sh | sh
```

What users see is in [Install](../../apps/web-corpsite/content/docs/self-hosting/index.mdx) and [Upgrade & manage](../../apps/web-corpsite/content/docs/self-hosting/manage.mdx).

## Commands

| Command          | What it does                                                                    |
| ---------------- | ------------------------------------------------------------------------------- |
| `init`           | Checks the host, asks for the domain, HTTPS and sign-in, then starts the stack. |
| `upgrade`        | Updates the binary, rewrites the stack files, pulls the images and restarts.    |
| `up`             | Starts the stack, or applies a change to `.env.production`.                     |
| `down`           | Stops the stack.                                                                |
| `logs [service]` | Shows the last 200 lines of the logs.                                           |
| `status`         | Lists the services.                                                             |

Every command takes `--dir <path>`. The default is `/opt/openperf` as root, else `~/openperf`.

## Run it

```bash
bun run --cwd tools/setup start -- --help
bun run --cwd tools/setup test
bun run --cwd tools/setup compile
```

`compile` writes `dist/openperf-setup-linux-x64` and `dist/openperf-setup-linux-arm64`. It is not
called `build`, so `bun run build` in the root skips it. `init` runs on Linux only.

## Layout

| Path                 | Holds                                                                |
| -------------------- | -------------------------------------------------------------------- |
| `src/main.ts`        | Reads the command and prints the help.                               |
| `src/commands`       | `init`, `upgrade` and the Compose commands.                          |
| `src/libs/host`      | Host checks: Docker, AVX2, ports, DNS and the preset for the RAM.    |
| `src/libs/install`   | `.env.production`, the stack files and the `docker compose` command. |
| `src/libs/prompts`   | The questions of `init`.                                             |
| `src/libs/release`   | Finds the latest release and replaces the binary.                    |
| `src/libs/templates` | The files bundled into the binary.                                   |
| `templates`          | The Caddy overlay: `compose.caddy.yml` and `config/caddy/Caddyfile`. |

## Rules

- The stack files are imported as text: `compose.production.yml`, `config/presets` and
  `config/clickhouse` from the repository root, the Caddy overlay from `templates`, which mirrors
  the install directory. A new file the stack needs goes into `src/libs/templates` and into the
  bundle in `release.yml`.
- The version is the image tag in `compose.production.yml`, which release-please sets.
- `init` never overwrites an install, and `upgrade` never touches `.env.production`.
- Every question has a flag, so `init --yes` asks nothing.
- `apps/web-corpsite/public/install.sh` downloads the binary. It stays POSIX `sh` and installs
  the newest release that carries `openperf-setup-linux-*` and `openperf-setup-checksums.txt`.
