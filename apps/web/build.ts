import { rmSync, writeFileSync } from "node:fs";

const entry = `import { parseArgs } from "node:util";

const HEALTHCHECK_TIMEOUT_MS = 2500;

const readPort = () => {
  const parsed = Number(process.env.PORT);

  return Number.isInteger(parsed) && parsed >= 1 && parsed <= 65_535 ? parsed : 3000;
};

const {
  positionals: [command],
} = parseArgs({ args: Bun.argv.slice(2), allowPositionals: true });

const run = async () => {
  if (command === "healthcheck") {
    const response = await fetch(\`http://127.0.0.1:\${readPort()}/health/live\`, {
      signal: AbortSignal.timeout(HEALTHCHECK_TIMEOUT_MS),
    }).catch(() => undefined);

    process.exit(response?.ok ? 0 : 1);
  } else if (command !== undefined) {
    console.error(\`Unknown command: \${command}\`);
    process.exit(1);
  } else {
    const { default: app } = await import("./server/server.js");
    const server = Bun.serve({ port: readPort(), fetch: app.fetch });
    let stopping = false;
    const stop = () => {
      if (stopping) {
        return;
      }
      stopping = true;
      void server.stop().finally(() => process.exit(0));
    };

    process.on("SIGTERM", stop);
    process.on("SIGINT", stop);
  }
};

void run();
`;

writeFileSync("dist/main.ts", entry);

const result = Bun.spawnSync(
  ["bun", "build", "dist/main.ts", "--target=bun", "--minify", "--outdir", "dist"],
  {
    stdout: "inherit",
    stderr: "inherit",
  },
);

rmSync("dist/main.ts", { force: true });

if (result.exitCode !== 0) {
  process.exit(result.exitCode);
}
