import type { ParseArgsOptionsConfig } from "node:util";

export const CLI_OPTIONS = {
  url: { type: "string" },
  token: { type: "string" },
  project: { type: "string" },
  release: { type: "string" },
  ref: { type: "string" },
  "url-prefix": { type: "string" },
  help: { short: "h", type: "boolean" },
  version: { short: "v", type: "boolean" },
} as const satisfies ParseArgsOptionsConfig;

export const SETTING_ENV_NAMES = {
  url: "OPENPERF_URL",
  token: "OPENPERF_AUTH_TOKEN",
  project: "OPENPERF_PROJECT",
  release: "OPENPERF_RELEASE",
} as const;

export const USAGE = `Usage:
  openperf releases create [--ref <commit>]
  openperf sourcemaps upload <directory> [--url-prefix <prefix>]

Options:
  --url <url>          OpenPerf API URL, or OPENPERF_URL
  --token <token>      API token (opt_…), or OPENPERF_AUTH_TOKEN
  --project <id>       Project ID, or OPENPERF_PROJECT
  --release <version>  Release version, or OPENPERF_RELEASE
  --ref <commit>       Commit the release was built from
  --url-prefix <path>  Where the uploaded files are served from, ~/ by default
  -h, --help           Show this help
  -v, --version        Show the CLI version`;
