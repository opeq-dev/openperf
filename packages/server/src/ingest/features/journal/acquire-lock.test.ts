import { describe, expect, it, onTestFinished } from "bun:test";
import { mkdtemp, rm, utimes } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";

import { acquireLock } from "./acquire-lock";
import { LOCK_FILE } from "./constants";

const createDirectory = async () => {
  const directory = await mkdtemp(join(tmpdir(), "openperf-journal-"));

  onTestFinished(() => rm(directory, { recursive: true }));

  return directory;
};

describe("acquireLock", () => {
  it("should give the directory to the next process once the lock is released", async () => {
    const directory = await createDirectory();
    const release = await acquireLock(directory);
    await release();
    await (
      await acquireLock(directory)
    )();
    expect(await Bun.file(join(directory, LOCK_FILE)).exists()).toBe(false);
  });

  it("should take over a lock whose holder stopped renewing it", async () => {
    const directory = await createDirectory();
    await Bun.write(join(directory, LOCK_FILE), "crashed");
    await utimes(join(directory, LOCK_FILE), new Date(0), new Date(0));
    const release = await acquireLock(directory);
    expect(await Bun.file(join(directory, LOCK_FILE)).text()).not.toBe("crashed");
    await release();
  });

  it("should wait while another handle holds the lock and acquire it once released", async () => {
    const directory = await createDirectory();
    const first = await acquireLock(directory);
    let acquired = false;
    const waiting = acquireLock(directory).then((release) => {
      acquired = true;
      return release;
    });
    await Bun.sleep(60);
    expect(acquired).toBe(false);
    await first();
    const second = await waiting;
    expect(acquired).toBe(true);
    await second();
  });
});
