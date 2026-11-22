import { existsSync, readFileSync } from "node:fs";
import { isBuiltin } from "node:module";
import { dirname, join, resolve } from "node:path";

export interface GetDeclaredModulesParams {
  names: readonly string[];
  root: string;
}

const isRecord = (value: unknown): value is Record<string, unknown> => {
  return typeof value === "object" && value !== null;
};

const getAncestors = (directory: string): string[] => {
  const parent = dirname(directory);
  return parent === directory ? [directory] : [directory, ...getAncestors(parent)];
};

const readDependencies = (manifest: string): string[] => {
  try {
    const json: unknown = JSON.parse(readFileSync(manifest, "utf8"));

    return isRecord(json)
      ? [json.dependencies, json.devDependencies]
          .filter((dependencies) => isRecord(dependencies))
          .flatMap((dependencies) => Object.keys(dependencies))
      : [];
  } catch {
    return [];
  }
};

export const getDeclaredModules = ({ names, root }: GetDeclaredModulesParams): string[] => {
  const directories = getAncestors(resolve(root));
  const declared = new Set(
    directories.some((directory) => existsSync(join(directory, "node_modules")))
      ? directories
          .map((directory) => join(directory, "package.json"))
          .filter((manifest) => existsSync(manifest))
          .flatMap((manifest) => readDependencies(manifest))
      : [],
  );

  return names.filter((name) => isBuiltin(name) || declared.has(name));
};
