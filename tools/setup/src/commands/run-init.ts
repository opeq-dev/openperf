import { writeFile } from "node:fs/promises";
import { totalmem } from "node:os";
import { join } from "node:path";
import { parseArgs } from "node:util";

import { cancel, confirm, intro, log, note, outro } from "@clack/prompts";

import { CADDY_PORTS, ENV_FILE, GIBIBYTE, PRESETS, SERVICE_PORTS } from "../constants";
import { checkHost, choosePreset, findBusyPorts, findStackVolumes } from "../libs/host";
import {
  buildEnvFile,
  buildNextSteps,
  generateSecrets,
  resolveDirectory,
  startStack,
  toOrigins,
  writeStackFiles,
} from "../libs/install";
import { askProxy, askSignIn, askSite, confirmDns, unwrapAnswer } from "../libs/prompts";
import { stackVersion } from "../libs/templates";
import type { InitFlags, Preset, Site } from "../types";

const readPreset = async (flags: InitFlags): Promise<Preset> => {
  const checks = await checkHost();
  checks
    .filter((check) => !check.ok)
    .forEach((check) => {
      log.error(`${check.title}\n${check.hint}`);
    });

  if (checks.some((check) => !check.ok)) {
    throw new Error("Fix the host and run `openperf-setup init` again.");
  }

  const memory = `${(totalmem() / GIBIBYTE).toFixed(1)} GiB RAM`;
  const preset =
    flags.preset === undefined
      ? choosePreset(totalmem())
      : PRESETS.find((candidate) => candidate === flags.preset);

  if (!preset) {
    throw new Error(
      flags.preset === undefined
        ? `OpenPerf needs 4 GB of RAM and this host has ${memory}. Pass --preset dev to install anyway.`
        : `--preset must be ${PRESETS.join(", ")} (got "${flags.preset}")`,
    );
  }

  const volumes = await findStackVolumes();

  if (volumes.length > 0) {
    throw new Error(
      `Docker holds the data of an earlier install, and its passwords are in the old ${ENV_FILE}. Put that file into the install directory and run \`openperf-setup upgrade\`. To start over and lose the data, run \`docker volume rm ${volumes.join(" ")}\`.`,
    );
  }

  log.success(`${[...checks.map((check) => check.title), memory].join(", ")} → preset ${preset}`);

  return preset;
};

const readProxy = async (flags: InitFlags, site: Site) => {
  const proxy = site.kind === "local" ? "external" : await askProxy(flags);
  const ports = [...(proxy === "caddy" ? CADDY_PORTS : []), ...Object.values(SERVICE_PORTS)];
  const busy = await findBusyPorts(ports);

  if (busy.length > 0) {
    throw new Error(
      `OpenPerf needs ports ${ports.join(", ")}, and ${busy.join(", ")} ${busy.length === 1 ? "is" : "are"} in use. Stop what listens there and run \`openperf-setup init\` again.`,
    );
  }

  return proxy;
};

export const runInit = async (args: string[]) => {
  const { values: flags } = parseArgs({
    args,
    options: {
      dir: { type: "string" },
      domain: { type: "string" },
      local: { type: "boolean" },
      proxy: { type: "string" },
      preset: { type: "string" },
      "resend-key": { type: "string" },
      "email-from": { type: "string" },
      yes: { type: "boolean", short: "y" },
    },
  });
  const directory = resolveDirectory(flags.dir);

  if (flags.local && (flags.domain || flags.proxy)) {
    throw new Error(
      "--local serves OpenPerf on localhost ports without a proxy, so drop --domain and --proxy.",
    );
  }

  if (flags.yes && !flags.local && !(flags.domain && flags["resend-key"])) {
    throw new Error("--yes needs --local, or --domain <domain> and --resend-key <key>.");
  }

  if (await Bun.file(join(directory, ENV_FILE)).exists()) {
    throw new Error(
      `${directory} already holds an install. Update it with \`openperf-setup upgrade\`.`,
    );
  }

  intro(`OpenPerf ${stackVersion}`);

  const preset = await readPreset(flags);
  const site = await askSite(flags);
  const install = { directory, preset, proxy: await readProxy(flags, site) };
  const answers = { site, signIn: await askSignIn(flags, site) };

  if (site.kind === "domain") {
    await confirmDns(flags, site.domain);
  }

  if (
    !flags.yes &&
    !unwrapAnswer<boolean>(
      await confirm({ message: `Install to ${directory} and start OpenPerf?` }),
    )
  ) {
    cancel("Nothing was installed.");
    process.exit(0);
  }

  await writeStackFiles(install);
  await writeFile(
    join(directory, ENV_FILE),
    buildEnvFile({ answers, preset: install.preset, secrets: generateSecrets() }),
    { mode: 0o600 },
  );
  await startStack(install);

  note(buildNextSteps({ answers, install }), "Next steps");
  outro(`Open ${toOrigins(site).dashboard}`);
};
