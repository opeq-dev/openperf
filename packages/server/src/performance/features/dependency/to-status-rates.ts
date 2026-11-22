import { readOptionalNumber, type Row } from "../../../platform/clickhouse";

export const toStatusRates = (row: Row | undefined) => ({
  status4xxRate: readOptionalNumber(row?.status_4xx_rate) ?? 0,
  status5xxRate: readOptionalNumber(row?.status_5xx_rate) ?? 0,
});
