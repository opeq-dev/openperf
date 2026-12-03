import { select } from "@clack/prompts";

import { PROXIES } from "../../constants";
import type { InitFlags, Proxy } from "../../types";
import { unwrapAnswer } from "./unwrap-answer";

export const askProxy = async (flags: InitFlags): Promise<Proxy> => {
  if (flags.proxy !== undefined) {
    const proxy = PROXIES.find((candidate) => candidate === flags.proxy);

    if (!proxy) {
      throw new Error(`--proxy must be ${PROXIES.join(" or ")} (got "${flags.proxy}")`);
    }

    return proxy;
  }

  return flags.yes
    ? "caddy"
    : unwrapAnswer<Proxy>(
        await select<Proxy>({
          message: "HTTPS",
          options: [
            { value: "caddy", label: "Caddy with automatic certificates", hint: "recommended" },
            { value: "external", label: "I run my own reverse proxy" },
          ],
        }),
      );
};
