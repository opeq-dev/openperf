import { ATTR_ERROR_TYPE } from "@openperf/shared/attributes";

import { type Attributes, createHexId, type Primitive, type Span } from "../../../core";
import type { SpanEventRecord, SpanKind, SpanRecord } from "../../types";
import { getNowMs } from "../time";

export interface BrowserSpanParams {
  attributes: Attributes;
  kind: SpanKind;
  name: string;
  onEnd: (record: SpanRecord) => void;
  parent: BrowserSpan | undefined;
  sampleRate: number;
  startTimeMs: number;
}

export class BrowserSpan implements Span {
  readonly sampled: boolean;
  readonly spanId: string = createHexId(8);
  readonly traceId: string;
  private attributes: Attributes;
  private readonly anchorEpochMs = getNowMs();
  private readonly anchorMonotonicMs = performance.now();
  private ended = false;
  private name: string;
  private readonly events: SpanEventRecord[] = [];
  private failed = false;

  constructor(private readonly params: BrowserSpanParams) {
    this.attributes = params.attributes;
    this.name = params.name;
    this.traceId = params.parent?.traceId ?? createHexId(16);
    this.sampled = params.parent?.sampled ?? Math.random() < params.sampleRate;
  }

  private getMonotonicNowMs(): number {
    return this.anchorEpochMs + performance.now() - this.anchorMonotonicMs;
  }

  get startTimeMs(): number {
    return this.params.startTimeMs;
  }

  end(timeMs?: number): void {
    if (this.ended) {
      return;
    }

    this.ended = true;
    const nowMs = this.getMonotonicNowMs();

    if (this.sampled) {
      this.params.onEnd({
        attributes: this.attributes,
        endTimeMs: Math.max(this.params.startTimeMs, Math.min(timeMs ?? nowMs, nowMs)),
        events: this.events,
        failed: this.failed,
        kind: this.params.kind,
        name: this.name,
        parentSpanId: this.params.parent?.spanId,
        spanId: this.spanId,
        startTimeMs: this.params.startTimeMs,
        traceId: this.traceId,
      });
    }
  }

  fail(exception: Attributes | null): void {
    if (exception) {
      this.events.push({
        attributes: exception,
        name: "exception",
        timeMs: this.getMonotonicNowMs(),
      });
    }

    this.failed = true;
    this.end();
  }

  getAttribute(key: string): Primitive | undefined {
    return this.attributes[key];
  }

  setAttribute(key: string, value: Primitive): void {
    this.attributes = { ...this.attributes, [key]: value };
  }

  setError(type: string): void {
    this.setAttribute(ATTR_ERROR_TYPE, type);
    this.failed = true;
  }

  updateName(name: string): void {
    this.name = name;
  }

  toTraceparent(): string {
    return `00-${this.traceId}-${this.spanId}-${this.sampled ? "01" : "00"}`;
  }
}
