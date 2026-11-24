import type { ReplaySegmentHeader } from "@openperf/shared/replays";

import type { User } from "../../../core";

export interface RecordFunction {
  (options: RecordOptions): (() => void) | undefined;
  takeFullSnapshot(isCheckout?: boolean): void;
}

export interface RecordOptions extends RecordPrivacyOptions {
  emit: (event: ReplayEvent, isCheckout?: boolean) => void;
}

export interface RecordPrivacyOptions {
  blockSelector: string;
  ignoreSelector?: string;
  maskAllInputs: boolean;
  maskTextSelector: string;
  sampling: { input: "last"; mousemove: number; scroll: number };
  slimDOMOptions: "all";
}

export interface ReplayContext {
  environment: string | undefined;
  release: string | undefined;
  user: null | User;
}

export interface ReplayEvent {
  data: unknown;
  timestamp: number;
  type: number;
}

export interface ReplayOptions {
  /** CSS selectors of elements to replace with an empty box of the same size. */
  block?: string[];
  /**
   * Replaces images, video, audio, canvas and SVG with empty boxes.
   *
   * @default true
   */
  blockAllMedia?: boolean;
  /** CSS selectors of inputs whose changes are not recorded. */
  ignore?: string[];
  /** CSS selectors of elements whose text is replaced with asterisks. */
  mask?: string[];
  /**
   * Replaces the value of every text field, select and textarea with asterisks.
   *
   * @default true
   */
  maskAllInputs?: boolean;
  /**
   * Replaces all text with asterisks.
   *
   * @default true
   */
  maskAllText?: boolean;
}

export interface ReplayRecorder {
  start(params: StartRecorderParams): void;
  stop(): void;
  takeFullSnapshot(): void;
}

export type ReplaySendResult =
  | { retryAfterMs?: number; status: "failed" }
  | { status: "rejected" }
  | { status: "sent" };

export interface SendReplayParams {
  events: ReplayEvent[];
  header: ReplaySegmentHeader;
  keepalive: boolean;
}

export interface StartRecorderParams {
  emit: (event: ReplayEvent, isCheckout: boolean) => void;
}
