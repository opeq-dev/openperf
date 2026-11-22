import { onTestFinished, vi } from "vite-plus/test";
import { z } from "zod";

import { destination } from "../../destination";
import { logger } from "../../logger";

const logRecord = z.record(z.string(), z.unknown());

export const recordLogs = () => {
  const { level } = logger;
  const write = vi.spyOn(destination, "write").mockReturnValue(true);

  logger.level = "trace";
  onTestFinished(() => {
    logger.level = level;
    write.mockRestore();
  });

  return () => {
    return write.mock.calls.map(([line]) => logRecord.parse(JSON.parse(line)));
  };
};
