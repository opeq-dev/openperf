import type { ReactElement } from "react";

export interface TransactionCallRow {
  id: string;
  link: ReactElement;
  name: string;
  op: string;
  p95: number;
  perTransaction: number;
  timeSpentShare: number;
}
