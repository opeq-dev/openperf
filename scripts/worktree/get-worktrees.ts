import { createHash } from "node:crypto";
import { basename } from "node:path";

import { $ } from "bun";

const toSlug = (path: string) =>
  basename(path)
    .toLowerCase()
    .replaceAll(/[^a-z0-9]+/gu, "-")
    .replaceAll(/^-+|-+$/gu, "");

const toWorktreeId = (path: string, primary: string) => {
  const prefix = `${toSlug(primary)}-`;
  const slug = toSlug(path).startsWith(prefix) ? toSlug(path).slice(prefix.length) : toSlug(path);
  return `${slug.slice(0, 24).replace(/-+$/u, "") || "worktree"}-${createHash("sha1").update(path).digest("hex").slice(0, 4)}`;
};

export const getWorktrees = async () => {
  const top = (await $`git rev-parse --show-toplevel`.quiet().text()).trim();
  const paths = (await $`git worktree list --porcelain`.quiet().text())
    .split("\n")
    .filter((line) => line.startsWith("worktree "))
    .map((line) => line.slice("worktree ".length));
  const primary = paths[0] ?? top;
  return {
    top,
    primary,
    id: top === primary ? undefined : toWorktreeId(top, primary),
    ids: paths.slice(1).map((path) => toWorktreeId(path, primary)),
  };
};
