import type { MessageDescriptor } from "@lingui/core";
import { msg } from "@lingui/core/macro";

import type { PeriodLabels, TimeRange } from "./types";

export const TIME_RANGE_MS: Record<TimeRange, number> = {
  "15m": 15 * 60 * 1000,
  "1h": 60 * 60 * 1000,
  "24h": 24 * 60 * 60 * 1000,
  "7d": 7 * 24 * 60 * 60 * 1000,
  "30d": 30 * 24 * 60 * 60 * 1000,
  "90d": 90 * 24 * 60 * 60 * 1000,
};

export const TIME_WINDOW_KEYS = ["range", "from", "to"] as const;

export const TIME_RANGES = ["15m", "1h", "24h", "7d", "30d", "90d"] as const;

export const TIME_RANGE_LABELS: Record<TimeRange, MessageDescriptor> = {
  "15m": msg`Last 15 minutes`,
  "1h": msg`Last hour`,
  "24h": msg`Last day`,
  "7d": msg`Last 7 days`,
  "30d": msg`Last 30 days`,
  "90d": msg`Last 90 days`,
};

export const periodLabels: Record<"custom" | TimeRange, PeriodLabels> = {
  "15m": {
    current: msg`Last 15 min`,
    previous: msg`15 min before`,
    compare: msg`vs previous 15 minutes`,
  },
  "1h": { current: msg`Last hour`, previous: msg`Hour before`, compare: msg`vs previous hour` },
  "24h": { current: msg`Today`, previous: msg`Yesterday`, compare: msg`vs previous day` },
  "7d": { current: msg`This week`, previous: msg`Last week`, compare: msg`vs previous week` },
  "30d": {
    current: msg`Last 30 days`,
    previous: msg`30 days before`,
    compare: msg`vs previous 30 days`,
  },
  "90d": {
    current: msg`Last 90 days`,
    previous: msg`90 days before`,
    compare: msg`vs previous 90 days`,
  },
  custom: { current: msg`Selected`, previous: msg`Before`, compare: msg`vs previous period` },
};
