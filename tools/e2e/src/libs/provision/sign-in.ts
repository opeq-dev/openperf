import { postAuth } from "./post-auth";
import { readSignInCode } from "./read-sign-in-code";

export const signIn = async (email: string) => {
  await postAuth({ path: "/email-otp/send-verification-otp", body: { email, type: "sign-in" } });
  const response = await postAuth({
    path: "/sign-in/email-otp",
    body: { email, name: "E2E", otp: await readSignInCode(email) },
  });

  return response.headers
    .getSetCookie()
    .map((cookie) => cookie.split(";")[0])
    .join("; ");
};
