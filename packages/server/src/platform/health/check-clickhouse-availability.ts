import type { ClickhouseConnection } from "../clickhouse";
import { checkAvailability } from "./check-availability";

export const checkClickhouseAvailability = (clickhouse: Pick<ClickhouseConnection, "ping">) =>
  checkAvailability({ check: (signal) => clickhouse.ping(signal) });
