import { describe, expect, it } from "bun:test";

import { MAX_WEBHOOK_FAILURES } from "@openperf/shared";

import { isWebhookAutoDisabled } from "./isWebhookAutoDisabled";

describe("isWebhookAutoDisabled", () => {
  it.each([
    { consecutiveFailures: 0, expected: false },
    { consecutiveFailures: MAX_WEBHOOK_FAILURES - 1, expected: false },
    { consecutiveFailures: MAX_WEBHOOK_FAILURES, expected: true },
    { consecutiveFailures: MAX_WEBHOOK_FAILURES + 1, expected: true },
  ])(
    "should return $expected after $consecutiveFailures failures in a row",
    ({ consecutiveFailures, expected }) => {
      expect(isWebhookAutoDisabled({ consecutiveFailures })).toBe(expected);
    },
  );
});
