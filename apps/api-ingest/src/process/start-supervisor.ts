import { handleShutdown } from "@openperf/server/health";
import { logger } from "@openperf/server/logging";

import { RESTART_DELAY_MS } from "./constants";

const log = logger.child({ module: "ingest-supervisor" });

export const startSupervisor = (workers: number) => {
  const children = new Set<Bun.Subprocess>();
  let stopping = false;

  const command = Bun.isStandaloneExecutable
    ? [process.execPath]
    : [process.execPath, ...process.execArgv, Bun.main];

  const spawn = (role: readonly string[]) => {
    const child = Bun.spawn([...command, ...role], {
      stdio: ["ignore", "inherit", "inherit"],
    });

    children.add(child);

    void child.exited.then(async (code) => {
      children.delete(child);

      if (stopping) {
        return;
      }

      log.error({ role, code }, "Ingest process exited; restarting it");
      await Bun.sleep(RESTART_DELAY_MS);

      if (!stopping) {
        spawn(role);
      }
    });
  };

  spawn(["--role=exporter"]);

  Array.from({ length: workers }, (_, index) => spawn(["--role=intake", `--worker=${index}`]));

  handleShutdown({
    stop: async () => {
      stopping = true;
      children.forEach((child) => child.kill("SIGTERM"));
      await Promise.all([...children].map((child) => child.exited));
    },
  });
};
