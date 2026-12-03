import { afterEach, describe, expect, it } from "bun:test";
import { mkdtemp, rm } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";

import { CADDY_COMPOSE_FILE, ENV_FILE } from "../../constants";
import { readInstall } from "./read-install";

const directories: string[] = [];

const createDirectory = async (files: Record<string, string>) => {
  const directory = await mkdtemp(join(tmpdir(), "openperf-setup-"));
  directories.push(directory);
  await Promise.all(
    Object.entries(files).map(([name, content]) => Bun.write(join(directory, name), content)),
  );

  return directory;
};

afterEach(async () => {
  await Promise.all(directories.splice(0).map((directory) => rm(directory, { recursive: true })));
});

describe("readInstall", () => {
  it.each([
    { name: "with Caddy", files: { [CADDY_COMPOSE_FILE]: "services: {}" }, proxy: "caddy" },
    { name: "behind another proxy", files: {}, proxy: "external" },
  ])("should read the preset and proxy of an install $name", async ({ files, proxy }) => {
    const directory = await createDirectory({
      ...files,
      [ENV_FILE]: "API_ORIGIN=https://api.example.com\nOPENPERF_PRESET=dev\n",
    });

    expect(await readInstall(directory)).toEqual({ directory, preset: "dev", proxy });
  });

  it.each([
    { name: "has no settings file", files: {}, message: /No install/u },
    {
      name: "names no preset",
      files: { [ENV_FILE]: "API_ORIGIN=x\n" },
      message: /OPENPERF_PRESET/u,
    },
    {
      name: "names an unknown preset",
      files: { [ENV_FILE]: "OPENPERF_PRESET=local\n" },
      message: /OPENPERF_PRESET/u,
    },
  ])("should refuse a directory that $name", async ({ files, message }) => {
    await expect(readInstall(await createDirectory(files))).rejects.toThrow(message);
  });
});
