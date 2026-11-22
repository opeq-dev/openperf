import type { NestFastifyApplication } from "@nestjs/platform-fastify";

import { captureTestEmail } from "./capture-test-email";
import { postTestAuth } from "./post-test-auth";

interface RequestSignInCodeParams {
  app: NestFastifyApplication;
  email: string;
  remoteAddress: string;
}

export const requestSignInCode = async ({ app, email, remoteAddress }: RequestSignInCodeParams) => {
  const { code } = await captureTestEmail({
    app,
    action: async () => {
      const response = await postTestAuth({
        app,
        path: "/email-otp/send-verification-otp",
        remoteAddress,
        payload: { email, type: "sign-in" },
      });

      if (response.statusCode !== 200) {
        throw new Error(
          `Sending the sign-in code failed with ${response.statusCode}: ${response.body}`,
        );
      }
    },
  });

  if (!code) {
    throw new Error("No sign-in code was sent");
  }

  return code;
};
