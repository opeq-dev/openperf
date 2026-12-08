import { describe, expect, it } from "bun:test";

import { emailQueues } from "@openperf/server/email";
import { recordLogs } from "@openperf/server/logging/testing";
import { createFakeBoss } from "@openperf/server/testing";

import { registerEmailWorkers } from "./register-email-workers";

const message = { html: "<p>Hi</p>", subject: "Welcome", text: "Hi", to: "ada@example.test" };

describe("registerEmailWorkers", () => {
  it("should log the subject without the recipient or body when it skips an email", async () => {
    const readLogs = recordLogs();
    const { boss, runJob } = createFakeBoss();
    await registerEmailWorkers({ boss, config: {} });

    await runJob(emailQueues.send, { message });

    const skipped = readLogs().find((record) => record.subject === "Welcome");
    expect(skipped?.msg).toMatch(/^Skipped an email/u);
    expect({ to: skipped?.to, text: skipped?.text }).toEqual({ to: undefined, text: undefined });
  });

  it("should log the whole email instead of sending it when delivery is log", async () => {
    const readLogs = recordLogs();
    const { boss, runJob } = createFakeBoss();
    await registerEmailWorkers({ boss, config: { EMAIL_DELIVERY: "log" } });

    await runJob(emailQueues.send, { message });

    expect(readLogs().find((record) => record.subject === "Welcome")).toMatchObject({
      to: message.to,
      text: message.text,
    });
  });
});
