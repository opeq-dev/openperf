import { existsSync } from "node:fs";
import { join } from "node:path";

import { getWorktrees } from "./get-worktrees";

const ROUTES: Record<string, string> = {
  web: "",
  api: "api.",
  "api-ingest": "ingest.",
  mcp: "mcp.",
  "worker-errors": "worker-errors.",
  "worker-jobs": "worker-jobs.",
};

const app = process.argv[2] ?? "";
const { top, id } = await getWorktrees();

if (!(app in ROUTES)) {
  console.error(`Usage: bun scripts/worktree/dev.ts <${Object.keys(ROUTES).join("|")}>`);
  process.exitCode = 1;
} else if (id && !existsSync(join(top, "apps", app, ".env.local"))) {
  console.error("This worktree is not set up yet. Run bun run wt:setup first.");
  process.exitCode = 1;
} else {
  const child = Bun.spawn(
    ["portless", "--name", `${ROUTES[app]}${id ?? "openperf"}`, "bun", "run", "dev"],
    { cwd: join(top, "apps", app), stdio: ["inherit", "inherit", "inherit"] },
  );
  process.exitCode = await child.exited;
}
