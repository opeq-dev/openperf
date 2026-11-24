import { toDsn } from "../libs/api";
import { provision } from "../libs/provision";
import { packSdk, runCompose, stopStack, writeComposeEnv } from "../libs/stack";
import { CONTEXT_FILE, SERVER_INGEST_ORIGIN } from "./constants";

try {
  await packSdk();
  await runCompose(["up", "--build", "--detach", "--wait"]);
  const context = await provision();
  await writeComposeEnv({
    E2E_NODE_DSN: toDsn(SERVER_INGEST_ORIGIN, context.projects.node.dsn),
    E2E_BUN_DSN: toDsn(SERVER_INGEST_ORIGIN, context.projects.bun.dsn),
    E2E_RELEASE: context.release,
    E2E_API_TOKEN: context.apiToken,
    E2E_BROWSER_PROJECT_ID: context.projects.browser.id,
  });
  await runCompose([
    "--profile",
    "tools",
    "run",
    "--build",
    "--rm",
    "--no-deps",
    "browser-sourcemaps",
  ]);
  await runCompose([
    "--profile",
    "apps",
    "up",
    "--build",
    "--detach",
    "--wait",
    "--force-recreate",
    "node-app",
    "bun-app",
    "browser-app",
  ]);
  await Bun.write(CONTEXT_FILE, JSON.stringify(context));
  const child = Bun.spawn(["bun", "test", "--timeout=60000", ...process.argv.slice(2)], {
    stdio: ["inherit", "inherit", "inherit"],
  });
  process.exitCode = await child.exited;
} finally {
  await stopStack();
}
