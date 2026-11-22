import type { NestFastifyApplication } from "@nestjs/platform-fastify";
import { vi } from "vite-plus/test";

import { JobQueueService } from "../common/jobs";

interface CaptureTestEmailParams {
  action: () => Promise<unknown>;
  app: NestFastifyApplication;
}

export const captureTestEmail = async ({ action, app }: CaptureTestEmailParams) => {
  const send = vi.spyOn(app.get(JobQueueService), "send").mockResolvedValue(null);

  try {
    await action();
    const job = JSON.stringify(send.mock.calls.at(-1)?.[0] ?? {});

    return {
      to: job.match(/"to":"([^"]+)"/u)?.[1],
      code: job.match(/\b\d{6}\b/u)?.[0],
    };
  } finally {
    send.mockRestore();
  }
};
