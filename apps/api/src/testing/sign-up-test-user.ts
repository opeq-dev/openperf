import type { NestFastifyApplication } from "@nestjs/platform-fastify";
import { z } from "zod";

import { postTestAuth } from "./post-test-auth";
import { requestSignInCode } from "./request-sign-in-code";

export const signUpTestUser = async (app: NestFastifyApplication) => {
  const email = `${crypto.randomUUID()}@openperf.test`;
  const remoteAddress = `10.${crypto.getRandomValues(new Uint8Array(3)).join(".")}`;
  const response = await postTestAuth({
    app,
    path: "/sign-in/email-otp",
    remoteAddress,
    payload: {
      email,
      name: "Test User",
      otp: await requestSignInCode({ app, email, remoteAddress }),
    },
  });

  if (response.statusCode !== 200) {
    throw new Error(`Sign-in failed with ${response.statusCode}: ${response.body}`);
  }

  return {
    email,
    userId: z.object({ user: z.object({ id: z.string() }) }).parse(response.json()).user.id,
    cookie: response.cookies.map((cookie) => `${cookie.name}=${cookie.value}`).join("; "),
  };
};
