import { describe, expect, it, vi } from "bun:test";

import { registerWebhooks } from "./register-webhooks";

describe("registerWebhooks", () => {
  it("should register the webhook url of every provider that accepts webhooks", async () => {
    const register = vi.fn<(url: string) => Promise<void>>(() => Promise.resolve());

    await registerWebhooks({
      apiOrigin: "https://api.example.com",
      integrations: {
        inbound: (provider) =>
          provider === "telegram" ? { register, receive: () => null, verify: () => true } : null,
      },
    });

    expect(register).toHaveBeenCalledTimes(1);
    expect(register).toHaveBeenCalledWith(
      "https://api.example.com/api/v1/integrations/telegram/webhook",
    );
  });

  it("should reject when a provider fails to register so the job retries", async () => {
    const register = vi.fn<(url: string) => Promise<void>>(() =>
      Promise.reject(new Error("telegram is down")),
    );

    await expect(
      registerWebhooks({
        apiOrigin: "https://api.example.com",
        integrations: { inbound: () => ({ register, receive: () => null, verify: () => true }) },
      }),
    ).rejects.toThrow("telegram is down");
  });
});
