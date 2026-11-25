export interface Cursor extends Position {
  dropped: number;
  pausedSince?: number | undefined;
  pending?: Position | undefined;
  skip?: Position | undefined;
  written: number;
  writtenBytes: number;
}

export interface ExporterConfig {
  deadLetterAfterMs: number;
  deadLetterLimit: number;
  idleMs: number;
  lingerMs: number;
  maxBytes: number;
  now?: (() => number) | undefined;
  outageBackoffMs: number;
  outageMaxBackoffMs: number;
  retryBackoffMs: number;
  retryMaxBackoffMs: number;
}

export interface Frame {
  enqueuedAt: number;
  header: Uint8Array;
  keyHigh: number;
  keyLow: number;
  payload: Uint8Array;
  rows: number;
}

export interface JournalStats {
  dead: number;
  deadBytes: number;
  dropped: number;
  lagMs: number;
  pausedMs: number;
  pendingBytes: number;
  written: number;
  writtenBytes: number;
}

export interface LaneSink {
  isRejection(error: unknown): boolean;
  write(params: SinkWriteParams): Promise<void>;
}

export interface Position {
  offset: number;
  segment: number;
}

export type SinkFrame = Omit<Frame, "header">;

export interface TableBatch {
  readonly count: number;
  readonly table: string;
  write(projectId: string, emit: (row: Record<string, unknown>) => void): void;
}

export interface TableHandle<Row> {
  batch(rows: readonly Row[]): TableBatch;
  readonly table: string;
}

interface SinkWriteParams {
  body: Uint8Array;
  frames: readonly SinkFrame[];
  signal: AbortSignal;
  token: string;
}
