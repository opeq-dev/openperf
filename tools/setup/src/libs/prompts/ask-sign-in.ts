import { note, password, select, text } from "@clack/prompts";

import type { InitFlags, SignIn } from "../../types";
import { toOrigins } from "../install";
import { unwrapAnswer } from "./unwrap-answer";

type Method = SignIn["method"];

const OAUTH_SETUP = {
  github: "Create an OAuth app at https://github.com/settings/developers",
  google: "Create an OAuth client at https://console.cloud.google.com/apis/credentials",
};

const validateRequired = (value: string | undefined) => (value?.trim() ? undefined : "Required");

const askSecret = async (message: string) => {
  return unwrapAnswer<string>(await password({ message, validate: validateRequired })).trim();
};

const askRequired = async (message: string) => {
  return unwrapAnswer<string>(await text({ message, validate: validateRequired })).trim();
};

const askSender = async (domain: string) => {
  return unwrapAnswer<string>(
    await text({
      message: "Send email from (a domain verified in Resend)",
      initialValue: `OpenPerf <alerts@${domain}>`,
      validate: (value) => (value?.includes("@") ? undefined : "Enter a sender address"),
    }),
  ).trim();
};

const askMethod = async () => {
  return unwrapAnswer<Method>(
    await select<Method>({
      message: "Sign-in",
      options: [
        { value: "resend", label: "Email codes through Resend" },
        { value: "github", label: "GitHub OAuth" },
        { value: "google", label: "Google OAuth" },
      ],
    }),
  );
};

export const askSignIn = async (flags: InitFlags, domain: string): Promise<SignIn> => {
  if (flags["resend-key"]) {
    return {
      method: "resend",
      apiKey: flags["resend-key"],
      from: flags["email-from"] ?? `OpenPerf <alerts@${domain}>`,
    };
  }

  const method = await askMethod();

  if (method === "resend") {
    return { method, apiKey: await askSecret("Resend API key"), from: await askSender(domain) };
  }

  note(
    `${OAUTH_SETUP[method]}\nCallback URL: ${toOrigins(domain).api}/api/auth/callback/${method}`,
    "OAuth",
  );

  return {
    method,
    clientId: await askRequired("Client ID"),
    clientSecret: await askSecret("Client secret"),
  };
};
