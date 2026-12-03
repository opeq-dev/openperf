import { basename } from "node:path";
import { parseArgs } from "node:util";

import { intro, log, outro } from "@clack/prompts";

import { BINARY_NAME } from "../constants";
import { readInstall, resolveDirectory, startStack, writeStackFiles } from "../libs/install";
import { findLatestRelease, updateBinary } from "../libs/release";
import { stackVersion } from "../libs/templates";

const findNewerRelease = async () => {
  try {
    const release = await findLatestRelease();

    return release && Bun.semver.order(release.version, stackVersion) === 1 ? release : undefined;
  } catch (error) {
    log.warn(
      `Could not look for a newer ${BINARY_NAME} (${error instanceof Error ? error.message : String(error)}). Continuing with ${stackVersion}.`,
    );

    return undefined;
  }
};

export const runUpgrade = async (args: string[]) => {
  const { values: flags } = parseArgs({
    args,
    options: { dir: { type: "string" }, "no-self-update": { type: "boolean" } },
  });
  const install = await readInstall(resolveDirectory(flags.dir));
  const release =
    flags["no-self-update"] || !basename(process.execPath).startsWith(BINARY_NAME)
      ? undefined
      : await findNewerRelease();

  if (release) {
    log.step(`Updating ${BINARY_NAME} ${stackVersion} → ${release.version}`);

    try {
      await updateBinary(release);
    } catch (error) {
      throw new Error(
        `Could not replace ${process.execPath} (${error instanceof Error ? error.message : String(error)}). As root it works: \`sudo ${BINARY_NAME} upgrade --dir ${install.directory}\`, or pass --no-self-update to stay on ${stackVersion}.`,
        { cause: error },
      );
    }

    process.exit(
      await Bun.spawn(
        [process.execPath, "upgrade", "--no-self-update", "--dir", install.directory],
        { stdio: ["inherit", "inherit", "inherit"] },
      ).exited,
    );
  }

  intro(`OpenPerf ${stackVersion}`);
  const replaced = await writeStackFiles(install);

  if (replaced.length > 0) {
    log.info(`Replaced ${replaced.join(", ")}. The previous files are kept next to them as .bak.`);
  }

  await startStack(install);
  outro(`OpenPerf ${stackVersion} is running`);
};
