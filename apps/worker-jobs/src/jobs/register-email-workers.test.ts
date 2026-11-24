import { describe, expect, it } from "bun:test";

import { emailQueues } from "@openperf/server/email";
import { recordLogs } from "@openperf/server/logging/testing";
import { createFakeBoss } from "@openperf/server/testing";

import { registerEmailWorkers } from "./register-email-workers";

describe("registerEmailWorkers", () => {
  it.each([
    {
      content: "include",
      logSkippedContent: true,
      expected: { to: "ada@example.test", text: "Hi" },
    },
    { content: "omit", logSkippedContent: false, expected: { to: undefined, text: undefined } },
  ])(
    "should $content the recipient and body when it skips an email and logSkippedContent is $logSkippedContent",
    async ({ logSkippedContent, expected }) => {
      const readLogs = recordLogs();
      const { boss, runJob } = createFakeBoss();
      await registerEmailWorkers({ boss, config: {}, logSkippedContent });

      await runJob(emailQueues.send, {
        message: { html: "<p>Hi</p>", subject: "Welcome", text: "Hi", to: "ada@example.test" },
      });

      const skipped = readLogs().find((record) => record.subject === "Welcome");
      expect(skipped?.msg).toMatch(/^Skipped an email/u);
      expect({ to: skipped?.to, text: skipped?.text }).toEqual(expected);
    },
  );
});
