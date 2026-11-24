import { readIsoTime, readOptionalNumber, type Row } from "../../../platform/clickhouse";

export const toVitalBuckets = (rows: readonly Row[]) =>
  rows.map((row) => ({
    timestamp: readIsoTime(row.timestamp),
    lcp: readOptionalNumber(row.lcp_p75),
    fcp: readOptionalNumber(row.fcp_p75),
    cls: readOptionalNumber(row.cls_p75),
    inp: readOptionalNumber(row.inp_p75),
    ttfb: readOptionalNumber(row.ttfb_p75),
  }));
