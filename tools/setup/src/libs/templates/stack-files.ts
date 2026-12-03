import compose from "../../../../../compose.production.yml" with { type: "text" };
import cloudMemory from "../../../../../config/clickhouse/cloud/config.d/openperf-memory.xml" with { type: "text" };
import cloudLimits from "../../../../../config/clickhouse/cloud/users.d/openperf-limits.xml" with { type: "text" };
import systemLogs from "../../../../../config/clickhouse/common/config.d/openperf-system-logs.xml" with { type: "text" };
import profilers from "../../../../../config/clickhouse/common/users.d/openperf-profilers.xml" with { type: "text" };
import devMemory from "../../../../../config/clickhouse/dev/config.d/openperf-memory.xml" with { type: "text" };
import devLimits from "../../../../../config/clickhouse/dev/users.d/openperf-limits.xml" with { type: "text" };
import prodMemory from "../../../../../config/clickhouse/prod/config.d/openperf-memory.xml" with { type: "text" };
import prodLimits from "../../../../../config/clickhouse/prod/users.d/openperf-limits.xml" with { type: "text" };
import cloudPreset from "../../../../../config/presets/cloud.env" with { type: "text" };
import devPreset from "../../../../../config/presets/dev.env" with { type: "text" };
import prodPreset from "../../../../../config/presets/prod.env" with { type: "text" };
import { COMPOSE_FILE } from "../../constants";
import { toText } from "./to-text";

export const stackFiles = {
  [COMPOSE_FILE]: toText(compose),
  "config/presets/dev.env": devPreset,
  "config/presets/prod.env": prodPreset,
  "config/presets/cloud.env": cloudPreset,
  "config/clickhouse/common/config.d/openperf-system-logs.xml": toText(systemLogs),
  "config/clickhouse/common/users.d/openperf-profilers.xml": toText(profilers),
  "config/clickhouse/dev/config.d/openperf-memory.xml": toText(devMemory),
  "config/clickhouse/dev/users.d/openperf-limits.xml": toText(devLimits),
  "config/clickhouse/prod/config.d/openperf-memory.xml": toText(prodMemory),
  "config/clickhouse/prod/users.d/openperf-limits.xml": toText(prodLimits),
  "config/clickhouse/cloud/config.d/openperf-memory.xml": toText(cloudMemory),
  "config/clickhouse/cloud/users.d/openperf-limits.xml": toText(cloudLimits),
};
