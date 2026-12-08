import { log } from "@clack/prompts";

import { runCompose, runInit, runUpgrade } from "./commands";
import { stackVersion } from "./libs/templates";

const HELP = `openperf-setup ${stackVersion}: install and run a self-hosted OpenPerf

Usage: openperf-setup <command> [options]

Commands:
  init                  Set up OpenPerf on this host, step by step
    --domain <domain>   Dashboard domain, such as openperf.example.com
    --local             Run on this computer
    --proxy <kind>      caddy (automatic HTTPS) or external (your own proxy)
    --preset <name>     dev, prod or cloud instead of the one chosen by RAM
    --resend-key <key>  Resend API key for sign-in codes and alerts
    --email-from <from> Sender for --resend-key
    -y, --yes           Ask nothing; needs --local, or --domain and --resend-key
  upgrade               Update openperf-setup and OpenPerf to the latest release
    --no-self-update    Keep this openperf-setup and only update the stack to it
  up                    Start the stack, or apply changes to .env.production
  down                  Stop the stack
  logs [service]        Show logs, -f to follow
  status                List the services

Options:
  --dir <path>          Install directory (/opt/openperf as root, else ~/openperf)
`;

const [command, ...args] = Bun.argv.slice(2);

const run = async () => {
  if (command === "init") {
    await runInit(args);
  } else if (command === "upgrade") {
    await runUpgrade(args);
  } else if (command === "up" || command === "down" || command === "logs" || command === "status") {
    await runCompose(command, args);
  } else if (command === "-v" || command === "--version") {
    process.stdout.write(`${stackVersion}\n`);
  } else {
    process.stdout.write(HELP);
    process.exitCode = command === undefined || command === "-h" || command === "--help" ? 0 : 1;
  }
};

run().catch((error: unknown) => {
  log.error(error instanceof Error ? error.message : String(error));
  process.exit(1);
});
