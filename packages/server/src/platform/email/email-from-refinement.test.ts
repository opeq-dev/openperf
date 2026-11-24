import { describe, expect, it } from "bun:test";

import { emailEnvSchema } from "./config";
import { emailFromRefinement } from "./email-from-refinement";

const schema = emailEnvSchema.refine(...emailFromRefinement);

describe("emailFromRefinement", () => {
  it.each([
    { name: "without Resend", env: {}, success: true },
    {
      name: "with Resend and a sender",
      env: { RESEND_API_KEY: "re_1", EMAIL_FROM: "a@b.test" },
      success: true,
    },
    { name: "with Resend but no sender", env: { RESEND_API_KEY: "re_1" }, success: false },
  ])("should accept the email settings $name: $success", ({ env, success }) => {
    expect(schema.safeParse(env).success).toBe(success);
  });
});
