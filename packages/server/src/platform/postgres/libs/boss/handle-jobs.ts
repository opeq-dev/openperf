import type { Job } from "pg-boss";

import { logger, withLogContext } from "../../../logging";

const log = logger.child({ module: "jobs" });

export const handleJobs = <Data>(handler: (job: Job<Data>) => Promise<unknown>) => {
  return (jobs: Job<Data>[]) => {
    return Promise.all(
      jobs.map((job) => {
        return withLogContext({ queue: job.name, jobId: job.id }, async () => {
          const startedAt = performance.now();

          log.debug("Job started");

          try {
            await handler(job);
          } catch (error) {
            log.error({ err: error }, "Job failed");
            throw error;
          }

          log.debug({ durationMs: Math.round(performance.now() - startedAt) }, "Job finished");
        });
      }),
    );
  };
};
