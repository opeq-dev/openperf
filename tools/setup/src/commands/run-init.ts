import { writeFile } from "node:fs/promises";
import { totalmem } from "node:os";
import { join } from "node:path";
import { parseArgs } from "node:util";

import { cancel, confirm, intro, log, note, outro } from "@clack/prompts";

import { CADDY_PORTS, ENV_FILE, GIBIBYTE, PRESETS } from "../constants";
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
import { askDomain, askProxy, askSignIn, confirmDns, unwrapAnswer } from "../libs/prompts";
import { stackVersion } from "../libs/templates";
import type { InitFlags, Preset } from "../types";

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

const readProxy = async (flags: InitFlags) => {
  const proxy = await askProxy(flags);
  const busy = proxy === "caddy" ? await findBusyPorts(CADDY_PORTS) : [];

  if (busy.length > 0) {
    throw new Error(
      `Port ${busy.join(" and ")} is in use, and Caddy needs ${CADDY_PORTS.join(" and ")}. Stop what listens there, or choose your own reverse proxy.`,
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
      proxy: { type: "string" },
      preset: { type: "string" },
      "resend-key": { type: "string" },
      "email-from": { type: "string" },
      yes: { type: "boolean", short: "y" },
    },
  });
  const directory = resolveDirectory(flags.dir);

  if (flags.yes && !(flags.domain && flags["resend-key"])) {
    throw new Error("--yes needs --domain <domain> and --resend-key <key>.");
  }

  if (await Bun.file(join(directory, ENV_FILE)).exists()) {
    throw new Error(
      `${directory} already holds an install. Update it with \`openperf-setup upgrade\`.`,
    );
  }

  intro(`OpenPerf ${stackVersion}`);

  const preset = await readPreset(flags);
  const domain = await askDomain(flags);
  const install = { directory, preset, proxy: await readProxy(flags) };
  const answers = { domain, signIn: await askSignIn(flags, domain) };
  await confirmDns(flags, domain);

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

  note(buildNextSteps(install), "Next steps");
  outro(`Open ${toOrigins(domain).dashboard}`);
};
