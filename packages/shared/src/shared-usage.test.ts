import { dirname, join, relative } from "node:path";

import { Glob } from "bun";
import { describe, expect, it } from "vite-plus/test";
import { z } from "zod";

interface ImportStatement {
  names: string[];
  specifier: string;
}

interface ResolveNameParams {
  file: string;
  name: string;
}

const sourceRoot = import.meta.dirname;
const repositoryRoot = join(sourceRoot, "../../..");
const clientRoots = ["apps/web/src", "packages/sdk/src"];
const statementPattern = /(?:import|export)\s+(?:type\s+)?\{([^}]*)\}\s+from\s+"([^"]+)"/gu;

const readStatements = async (file: string): Promise<ImportStatement[]> => {
  const source = await Bun.file(file).text();

  return [...source.matchAll(statementPattern)].map(([, names = "", specifier = ""]) => ({
    specifier,
    names: names
      .split(",")
      .map((part) => part.replace(/^\s*type\s+/u, "").trim())
      .filter(Boolean),
  }));
};

const listFiles = async (directory: string) => {
  const files = await Array.fromAsync(new Glob("**/*.{ts,tsx}").scan({ cwd: directory }));
  return files.map((file) => join(directory, file));
};

const resolveModule = async (from: string, specifier: string) => {
  const base = join(dirname(from), specifier);
  const candidates = [`${base}.ts`, join(base, "index.ts"), base];
  const exists = await Promise.all(candidates.map((candidate) => Bun.file(candidate).exists()));

  return candidates[exists.indexOf(true)];
};

const resolveName = async ({ file, name }: ResolveNameParams): Promise<string> => {
  const statements = await readStatements(file);
  const reexport = statements.find(
    (statement) =>
      statement.specifier.startsWith(".") &&
      statement.names.some((part) => part.split(" as ").at(-1)?.trim() === name),
  );
  const target = reexport && (await resolveModule(file, reexport.specifier));

  if (!reexport || !target) {
    return file;
  }

  const original = reexport.names
    .find((part) => part.split(" as ").at(-1)?.trim() === name)
    ?.split(" as ")[0]
    ?.trim();

  return resolveName({ file: target, name: original ?? name });
};

const readPackageEntries = async () => {
  const manifest = z
    .object({ name: z.string(), exports: z.record(z.string(), z.string()) })
    .parse(await Bun.file(join(sourceRoot, "../package.json")).json());

  return new Map(
    Object.entries(manifest.exports).map(([subpath, file]) => [
      join(manifest.name, subpath),
      join(sourceRoot, "..", file),
    ]),
  );
};

const collectUsedFiles = async () => {
  const entries = await readPackageEntries();
  const clientFiles = (
    await Promise.all(clientRoots.map((root) => listFiles(join(repositoryRoot, root))))
  ).flat();
  const statements = (await Promise.all(clientFiles.map((file) => readStatements(file)))).flat();
  const pending = await Promise.all(
    statements.flatMap(({ names, specifier }) => {
      const entry = entries.get(specifier);
      return entry ? names.map((name) => resolveName({ file: entry, name })) : [];
    }),
  );
  const used = new Set<string>();

  while (pending.length > 0) {
    const file = pending.pop();

    if (file === undefined || used.has(file)) {
      continue;
    }

    used.add(file);
    const local = (await readStatements(file)).filter(({ specifier }) => specifier.startsWith("."));
    const targets = await Promise.all(
      local.map(async ({ names, specifier }) => {
        const target = await resolveModule(file, specifier);
        return target ? Promise.all(names.map((name) => resolveName({ file: target, name }))) : [];
      }),
    );
    pending.push(...targets.flat());
  }

  return used;
};

describe("@openperf/shared", () => {
  it("should hold only files that the web app or the SDK import", async () => {
    const used = await collectUsedFiles();
    const files = await listFiles(sourceRoot);
    const unused = files.filter(
      (file) => !file.endsWith(".test.ts") && !file.endsWith("/index.ts") && !used.has(file),
    );

    expect(unused.map((file) => relative(sourceRoot, file))).toEqual([]);
  });
});
