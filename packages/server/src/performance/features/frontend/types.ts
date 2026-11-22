import type { ReadRows } from "../../../platform/clickhouse";
import type { WebVitals } from "./web-vitals-schema";

export interface BrowserScope {
  environment?: readonly string[] | undefined;
  projectIds: readonly string[];
  read: ReadRows;
}

export interface WebVitalPage {
  lastSeenAt: string;
  pageViews: number;
  transaction: string;
  vitals: WebVitals;
}
