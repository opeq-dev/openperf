export interface BundleFrame {
  callee: string;
  column: number;
  line: number;
  minified: string;
  source: string;
  target: number;
}

export type SourceBundle = ReadonlyMap<string, BundleFrame>;
