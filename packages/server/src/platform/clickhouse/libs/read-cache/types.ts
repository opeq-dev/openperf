export interface EffectiveWindow extends QueryWindow {
  ttlMs: number;
}

export interface QueryWindow {
  from: string;
  to: string;
}

export type WindowMode = "buckets" | "list";
