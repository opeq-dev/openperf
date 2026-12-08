import { confirm, log } from "@clack/prompts";

import type { InitFlags } from "../../types";
import { resolveHosts } from "../host";
import { toOrigins } from "../install";
import { unwrapAnswer } from "./unwrap-answer";

export const confirmDns = async (flags: InitFlags, domain: string) => {
  const records = await resolveHosts(
    Object.values(toOrigins({ kind: "domain", domain })).map((origin) => new URL(origin).hostname),
  );
  const missing = records.filter((record) => record.addresses.length === 0);

  if (missing.length === 0) {
    log.success(
      `DNS\n${records.map((record) => `${record.host} → ${record.addresses.join(", ")}`).join("\n")}`,
    );

    return;
  }

  log.warn(
    `No DNS record yet for:\n${missing.map((record) => record.host).join("\n")}\nPoint each name at this server. Certificates are issued once the records resolve.`,
  );

  if (
    !flags.yes &&
    !unwrapAnswer<boolean>(
      await confirm({ message: "Continue without them?", initialValue: false }),
    )
  ) {
    throw new Error("Add the DNS records and run `openperf-setup init` again.");
  }
};
