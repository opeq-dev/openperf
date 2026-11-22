import { version } from "../../package.json";

export const SDK_VERSION: string = version;

export const INSTRUMENTATION_SCOPE = "@openperf/sdk";

export const CLIENT_KEY: unique symbol = Symbol.for("openperf.client");

export const DSN_TOKEN_PREFIX = "opf_";
