import { text } from "@clack/prompts";

import type { InitFlags } from "../../types";
import { isDomain } from "../install";
import { unwrapAnswer } from "./unwrap-answer";

const EXAMPLE = "openperf.example.com";

export const askDomain = async (flags: InitFlags) => {
  const domain = (
    flags.domain ??
    unwrapAnswer<string>(
      await text({
        message: "Dashboard domain (api., ingest. and mcp. subdomains are added to it)",
        placeholder: EXAMPLE,
        validate: (value) => {
          return isDomain(value?.trim().toLowerCase() ?? "")
            ? undefined
            : `Enter a domain without https://, such as ${EXAMPLE}`;
        },
      }),
    )
  )
    .trim()
    .toLowerCase();

  if (!isDomain(domain)) {
    throw new Error(`--domain must be a domain such as ${EXAMPLE} (got "${domain}")`);
  }

  return domain;
};
