import { note, password, select, text } from "@clack/prompts";

import type { InitFlags, SignIn, Site } from "../../types";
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

const toDefaultSender = (site: Site) => {
  return site.kind === "domain" ? `OpenPerf <alerts@${site.domain}>` : undefined;
};

const askSender = async (site: Site) => {
  return unwrapAnswer<string>(
    await text({
      message: "Send email from (a domain verified in Resend)",
      placeholder: "OpenPerf <alerts@example.com>",
      initialValue: toDefaultSender(site) ?? "",
      validate: (value) => (value?.includes("@") ? undefined : "Enter a sender address"),
    }),
  ).trim();
};

const askMethod = async (site: Site) => {
  return unwrapAnswer<Method>(
    await select<Method>({
      message: "Sign-in",
      options: [
        ...(site.kind === "local"
          ? [{ value: "log" as const, label: "Codes in the logs", hint: "no email setup" }]
          : []),
        { value: "resend", label: "Email codes through Resend" },
        { value: "github", label: "GitHub OAuth" },
        { value: "google", label: "Google OAuth" },
      ],
    }),
  );
};

export const askSignIn = async (flags: InitFlags, site: Site): Promise<SignIn> => {
  if (flags["resend-key"]) {
    const from = flags["email-from"] ?? toDefaultSender(site);

    if (!from) {
      throw new Error("--resend-key with --local needs --email-from <sender>.");
    }

    return { method: "resend", apiKey: flags["resend-key"], from };
  }

  const method = flags.yes && site.kind === "local" ? "log" : await askMethod(site);

  if (method === "log") {
    return { method };
  }

  if (method === "resend") {
    return { method, apiKey: await askSecret("Resend API key"), from: await askSender(site) };
  }

  note(
    `${OAUTH_SETUP[method]}\nCallback URL: ${toOrigins(site).api}/api/auth/callback/${method}`,
    "OAuth",
  );

  return {
    method,
    clientId: await askRequired("Client ID"),
    clientSecret: await askSecret("Client secret"),
  };
};
