import { fileURLToPath } from "node:url";

export const COMPOSE_FILE = fileURLToPath(new URL("../../compose.yaml", import.meta.url));

export const ARTIFACTS_DIRECTORY = fileURLToPath(new URL("../../.artifacts", import.meta.url));

export const COMPOSE_ENV_FILE = `${ARTIFACTS_DIRECTORY}/compose.env`;

export const CONTEXT_FILE = `${ARTIFACTS_DIRECTORY}/context.json`;

export const SDK_DIRECTORY = fileURLToPath(new URL("../../../../packages/sdk", import.meta.url));

export const API_URL = "http://localhost:14000";

export const INGEST_URL = "http://localhost:14100";

export const DASHBOARD_ORIGIN = "http://localhost:14300";

export const NODE_APP_URL = "http://localhost:14201";

export const BUN_APP_URL = "http://localhost:14202";

export const BROWSER_APP_URL = "http://localhost:14300";

export const SERVER_INGEST_ORIGIN = "http://api-ingest:4100";

export const POLL_OPTIONS = { timeout: 30_000, interval: 500 };
