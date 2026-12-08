import { describe, expect, it, vi } from "bun:test";

import type { Fetcher } from "../http";
import { recordLogs } from "../logging/libs/testing";
import { EmailDeliveryError } from "./email-delivery-error";
import { sendEmail } from "./send-email";

const message = { to: "dev@openperf.test", subject: "Hi", html: "<p>Hi</p>", text: "Hi" };
const config = { RESEND_API_KEY: "re_test", EMAIL_FROM: "OpenPerf <alerts@openperf.test>" };

describe("sendEmail", () => {
  it("should skip without calling Resend when the API key is missing", async () => {
    const fetcher = vi.fn<Fetcher>();
    expect(await sendEmail({ config: {}, message, fetch: fetcher })).toBe("skipped");
    expect(fetcher).not.toHaveBeenCalled();
  });

  it("should write the message to the log without calling Resend when delivery is log", async () => {
    const readLogs = recordLogs();
    const fetcher = vi.fn<Fetcher>();

    expect(
      await sendEmail({ config: { ...config, EMAIL_DELIVERY: "log" }, message, fetch: fetcher }),
    ).toBe("logged");
    expect(fetcher).not.toHaveBeenCalled();
    expect(readLogs().find((record) => record.subject === "Hi")).toMatchObject({
      to: message.to,
      text: message.text,
    });
  });

  it("should send the message with the sender and idempotency key", async () => {
    const fetcher = vi.fn<Fetcher>(() => Promise.resolve(Response.json({ id: "email_1" })));
    expect(await sendEmail({ config, message, idempotencyKey: "delivery-1", fetch: fetcher })).toBe(
      "sent",
    );
    const [, init] = fetcher.mock.calls[0] ?? [];
    expect(new Headers(init?.headers).get("idempotency-key")).toBe("delivery-1");
    expect(JSON.parse(typeof init?.body === "string" ? init.body : "")).toEqual({
      from: config.EMAIL_FROM,
      ...message,
    });
  });

  it("should throw the status when Resend rejects the message", async () => {
    const sending = sendEmail({
      config,
      message,
      fetch: () => Promise.resolve(new Response("invalid", { status: 422 })),
    });
    await expect(sending).rejects.toBeInstanceOf(EmailDeliveryError);
    await expect(sending).rejects.toMatchObject({ status: 422 });
  });
});
