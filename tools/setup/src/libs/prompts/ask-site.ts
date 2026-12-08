import { select, text } from "@clack/prompts";

import type { InitFlags, Site } from "../../types";
import { isDomain, toOrigins } from "../install";
import { unwrapAnswer } from "./unwrap-answer";

const EXAMPLE = "openperf.example.com";

const askLocal = async () => {
  return unwrapAnswer<boolean>(
    await select({
      message: "Where does OpenPerf run?",
      options: [
        { value: false, label: "On a server with a domain" },
        {
          value: true,
          label: "On this computer",
          hint: `${toOrigins({ kind: "local" }).dashboard}, to try it out`,
        },
      ],
    }),
  );
};

const askDomain = async () => {
  return unwrapAnswer<string>(
    await text({
      message: "Dashboard domain (api., ingest. and mcp. subdomains are added to it)",
      placeholder: EXAMPLE,
      validate: (value) => {
        const domain = value?.trim().toLowerCase() ?? "";

        if (domain.endsWith(".localhost")) {
          return "For a local install, start the setup again and choose On this computer";
        }

        return isDomain(domain) ? undefined : `Enter a domain without https://, such as ${EXAMPLE}`;
      },
    }),
  );
};

export const askSite = async (flags: InitFlags): Promise<Site> => {
  if (flags.local || (flags.domain === undefined && !flags.yes && (await askLocal()))) {
    return { kind: "local" };
  }

  const domain = (flags.domain ?? (await askDomain())).trim().toLowerCase();

  if (domain.endsWith(".localhost")) {
    throw new Error(`--domain can't be a .localhost name (got "${domain}"). Pass --local instead.`);
  }

  if (!isDomain(domain)) {
    throw new Error(`--domain must be a domain such as ${EXAMPLE} (got "${domain}")`);
  }

  return { kind: "domain", domain };
};
