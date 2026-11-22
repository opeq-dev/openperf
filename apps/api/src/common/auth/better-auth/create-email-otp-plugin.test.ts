import { describe, expect, it, vi } from "vite-plus/test";

import { createEmailOtpPlugin } from "./create-email-otp-plugin";

describe("createEmailOtpPlugin", () => {
  it("should send nothing for a password reset code", async () => {
    const send = vi.fn<(job: unknown) => Promise<null>>(() => Promise.resolve(null));

    await createEmailOtpPlugin({
      appOrigin: "https://app.test",
      jobs: { send },
    }).options.sendVerificationOTP({
      email: "user@openperf.test",
      otp: "123456",
      type: "forget-password",
    });

    expect(send).not.toHaveBeenCalled();
  });

  it.each(["sign-in", "email-verification", "change-email"] as const)(
    "should send the code to the address for %s",
    async (type) => {
      const send = vi.fn<(job: unknown) => Promise<null>>(() => Promise.resolve(null));

      await createEmailOtpPlugin({
        appOrigin: "https://app.test",
        jobs: { send },
      }).options.sendVerificationOTP({
        email: "user@openperf.test",
        otp: "123456",
        type,
      });

      expect(send.mock.calls[0]?.[0]).toMatchObject({
        data: { message: { to: "user@openperf.test" } },
      });
      expect(JSON.stringify(send.mock.calls[0]?.[0])).toContain("123456");
    },
  );

  it("should link to the code step with the address and the code for sign-in", async () => {
    const send = vi.fn<(job: unknown) => Promise<null>>(() => Promise.resolve(null));

    await createEmailOtpPlugin({
      appOrigin: "https://app.test",
      jobs: { send },
    }).options.sendVerificationOTP({
      email: "user+tag@openperf.test",
      otp: "123456",
      type: "sign-in",
    });

    expect(JSON.stringify(send.mock.calls[0]?.[0])).toContain(
      "https://app.test/sign-in/code#email=user%2Btag%40openperf.test&code=123456",
    );
  });
});
