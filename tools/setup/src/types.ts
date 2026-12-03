import type { PRESETS, PROXIES } from "./constants";

export interface Answers {
  domain: string;
  signIn: SignIn;
}

export interface HostCheck {
  hint: string;
  ok: boolean;
  title: string;
}

export interface InitFlags {
  dir?: string;
  domain?: string;
  "email-from"?: string;
  preset?: string;
  proxy?: string;
  "resend-key"?: string;
  yes?: boolean;
}

export interface Install {
  directory: string;
  preset: Preset;
  proxy: Proxy;
}

export type Preset = (typeof PRESETS)[number];

export type Proxy = (typeof PROXIES)[number];

export interface Release {
  binaryUrl: string;
  checksumsUrl: string;
  version: string;
}

export interface Secrets {
  authSecret: string;
  clickhousePassword: string;
  integrationsKey: string;
  postgresPassword: string;
  storageSecret: string;
}

export type SignIn =
  | { apiKey: string; from: string; method: "resend" }
  | { clientId: string; clientSecret: string; method: "github" | "google" };
