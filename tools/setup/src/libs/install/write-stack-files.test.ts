import { afterEach, describe, expect, it } from "bun:test";
import { mkdtemp, readdir, rm } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";

import { CADDY_COMPOSE_FILE, COMPOSE_FILE } from "../../constants";
import { stackFiles } from "../templates";
import { writeStackFiles } from "./write-stack-files";

const directories: string[] = [];

const createInstall = async (proxy: "caddy" | "external") => {
  const directory = await mkdtemp(join(tmpdir(), "openperf-setup-"));
  directories.push(directory);

  return { directory, preset: "dev" as const, proxy };
};

afterEach(async () => {
  await Promise.all(directories.splice(0).map((directory) => rm(directory, { recursive: true })));
});

describe("writeStackFiles", () => {
  it.each([
    { proxy: "caddy" as const, expected: true },
    { proxy: "external" as const, expected: false },
  ])(
    "should write the Caddy overlay ($expected) for the $proxy proxy",
    async ({ proxy, expected }) => {
      const install = await createInstall(proxy);

      expect(await writeStackFiles(install)).toEqual([]);
      expect((await readdir(install.directory)).includes(CADDY_COMPOSE_FILE)).toBe(expected);
    },
  );

  it("should keep a changed file as .bak and report it when it writes again", async () => {
    const install = await createInstall("external");
    await writeStackFiles(install);
    await Bun.write(join(install.directory, COMPOSE_FILE), "services: {}\n");

    expect(await writeStackFiles(install)).toEqual([COMPOSE_FILE]);
    expect(await Bun.file(join(install.directory, `${COMPOSE_FILE}.bak`)).text()).toBe(
      "services: {}\n",
    );
    expect(await Bun.file(join(install.directory, COMPOSE_FILE)).text()).toBe(
      stackFiles[COMPOSE_FILE],
    );
  });
});
