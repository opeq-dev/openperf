export interface Rollup {
  columns: Readonly<Record<string, string>>;
  filter?: string | undefined;
  source: string;
  table: string;
  time: string;
}

export interface RollupWindow {
  from: string;
  prefix: string;
  to: string;
}
