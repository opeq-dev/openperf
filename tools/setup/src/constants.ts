export const BINARY_NAME = "openperf-setup";

export const BINARY_ASSET = `${BINARY_NAME}-linux-${process.arch}`;

export const CHECKSUMS_ASSET = `${BINARY_NAME}-checksums.txt`;

export const RELEASES_URL = "https://api.github.com/repos/opeq-dev/openperf/releases?per_page=30";

export const DEPLOY_DOCS_URL = "https://openperf.app/docs/self-hosting/manage";

export const PRESETS = ["dev", "prod", "cloud"] as const;

export const PROXIES = ["caddy", "external"] as const;

export const ENV_FILE = ".env.production";

export const COMPOSE_FILE = "compose.production.yml";

export const COMPOSE_PROJECT = "openperf";

export const CADDY_COMPOSE_FILE = "compose.caddy.yml";

export const CADDY_PORTS = [80, 443];

export const GIBIBYTE = 1024 ** 3;

export const PRESET_MEMORY_BYTES = { dev: 3.5 * GIBIBYTE, prod: 15 * GIBIBYTE };
