import { type Attributes, type Context, type Span, trace } from "@opentelemetry/api";
import type { Span as RecordedSpan } from "@opentelemetry/sdk-trace";

import { Scope } from "../../../core";
import type { ScopeEntry } from "./types";

export class ScopeStore {
  private readonly entries = new WeakMap<Span, ScopeEntry>();
  private readonly global = new Scope();

  attach(span: RecordedSpan, parentContext: Context): void {
    const parent = trace.getSpan(parentContext);
    this.entries.set(
      span,
      (parent && this.entries.get(parent)) ?? {
        root: span,
        scope: this.global.clone(),
      },
    );
  }

  getActive(): Scope {
    const span = trace.getActiveSpan();
    return (span && this.entries.get(span)?.scope) ?? this.global;
  }

  getActiveRoot(): RecordedSpan | undefined {
    const span = trace.getActiveSpan();
    return span && this.entries.get(span)?.root;
  }

  getAttributes(span: Span): Attributes {
    return this.entries.get(span)?.scope.getAttributes() ?? {};
  }
}
