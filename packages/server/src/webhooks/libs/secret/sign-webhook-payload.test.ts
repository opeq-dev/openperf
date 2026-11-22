import { describe, expect, it } from "vite-plus/test";

import { signWebhookPayload } from "./sign-webhook-payload";

describe("signWebhookPayload", () => {
  it("should match the Standard Webhooks reference signature", () => {
    expect(
      signWebhookPayload({
        secret: "whsec_MfKQ9r8GKYqrTwjUPD8ILPZIo2LaLaSw",
        id: "msg_p5jXN8AQM9LWM0D4loKWxJek",
        timestamp: 1_614_265_330,
        body: '{"test": 2432232314}',
      }),
    ).toBe("v1,g0hM9SsE+OTPJTGt/tmIKtSyZlE3uFJELVlNIOLJ1OE=");
  });
});
