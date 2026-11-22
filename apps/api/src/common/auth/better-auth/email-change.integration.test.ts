import { afterAll, describe, expect, it } from "vite-plus/test";

import { captureTestEmail, createTestApp, postTestAuth, signUpTestUser } from "../../../testing";

const app = await createTestApp();

afterAll(() => app.close());

const requestCurrentCode = (email: string) => {
  return captureTestEmail({
    app,
    action: () =>
      postTestAuth({
        app,
        path: "/email-otp/send-verification-otp",
        payload: { email, type: "email-verification" },
      }),
  });
};

describe("email change", () => {
  it("should refuse to send a code to the new address without one from the current address", async () => {
    const user = await signUpTestUser(app);
    const sent = await captureTestEmail({
      app,
      action: async () => {
        const response = await postTestAuth({
          app,
          cookie: user.cookie,
          path: "/email-otp/request-email-change",
          payload: { newEmail: `${crypto.randomUUID()}@openperf.test` },
        });
        expect(response.statusCode).toBe(400);
      },
    });
    expect(sent.code).toBeUndefined();
  });

  it("should refuse a wrong code from the current address", async () => {
    const user = await signUpTestUser(app);
    const current = await requestCurrentCode(user.email);
    const response = await postTestAuth({
      app,
      cookie: user.cookie,
      path: "/email-otp/request-email-change",
      payload: {
        newEmail: `${crypto.randomUUID()}@openperf.test`,
        otp: current.code === "000000" ? "111111" : "000000",
      },
    });
    expect(response.statusCode).toBe(400);
    expect(response.json()).toMatchObject({ code: "INVALID_OTP" });
  });

  it("should change the email once both the current and the new address confirm it", async () => {
    const user = await signUpTestUser(app);
    const newEmail = `${crypto.randomUUID()}@openperf.test`;
    const current = await requestCurrentCode(user.email);
    expect(current.to).toBe(user.email);
    const next = await captureTestEmail({
      app,
      action: () =>
        postTestAuth({
          app,
          cookie: user.cookie,
          path: "/email-otp/request-email-change",
          payload: { newEmail, otp: current.code ?? "" },
        }),
    });
    expect(next.to).toBe(newEmail);
    const response = await postTestAuth({
      app,
      cookie: user.cookie,
      path: "/email-otp/change-email",
      payload: { newEmail, otp: next.code ?? "" },
    });
    expect(response.statusCode).toBe(200);
  });
});
