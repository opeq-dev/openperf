import { getClient } from "../libs/client";
import type { Span, StartSpanOptions } from "../types";

const noopSpan: Span = { setAttribute: () => undefined };

/**
 * Runs `callback` in a span and returns its result. The span ends when the callback returns or
 * its promise settles, and fails when it throws or rejects. Before `init`, only runs the callback.
 */
export function startSpan<T>(
  options: StartSpanOptions,
  callback: (span: Span) => PromiseLike<T>,
): Promise<T>;
/**
 * Runs `callback` in a span and returns its result. The span ends when the callback returns, and
 * fails when it throws. Before `init`, only runs the callback.
 */
export function startSpan<T>(options: StartSpanOptions, callback: (span: Span) => T): T;
export function startSpan(options: StartSpanOptions, callback: (span: Span) => unknown): unknown {
  const client = getClient();
  return client ? client.startSpan(options, callback) : callback(noopSpan);
}
