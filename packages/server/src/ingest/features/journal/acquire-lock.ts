import { dlopen, FFIType } from "bun:ffi";
import { mkdir, open, stat, unlink } from "node:fs/promises";
import { join } from "node:path";

import { tryit } from "radashi";

import { LOCK_FILE, LOCK_WAIT_MS } from "./constants";

const LOCK_EX = 2;

const LOCK_NB = 4;

const LOCK_RETRY_MS = 50;

let flockFn: ((fd: number, operation: number) => number) | undefined;

const getFlock = () => {
  flockFn ??= dlopen(process.platform === "darwin" ? "libSystem.B.dylib" : "libc.so.6", {
    flock: { args: [FFIType.i32, FFIType.i32], returns: FFIType.i32 },
  }).symbols.flock;

  return flockFn;
};

const tryLock = async (path: string) => {
  const handle = await open(path, "a+");

  if (getFlock()(handle.fd, LOCK_EX | LOCK_NB) !== 0) {
    await handle.close();
    return null;
  }

  const [handleStat, [, pathStat]] = await Promise.all([handle.stat(), tryit(() => stat(path))()]);

  if (!pathStat || pathStat.ino !== handleStat.ino) {
    await handle.close();
    return null;
  }

  return handle;
};

export const acquireLock = async (directory: string) => {
  const path = join(directory, LOCK_FILE);
  const deadline = Date.now() + LOCK_WAIT_MS;

  await mkdir(directory, { recursive: true });

  let handle = await tryLock(path);

  while (!handle) {
    if (Date.now() > deadline) {
      throw new Error(`The journal in ${directory} is held by another process`);
    }

    await Bun.sleep(LOCK_RETRY_MS);
    handle = await tryLock(path);
  }

  await handle.truncate(0);
  await handle.write(crypto.randomUUID(), 0);

  return async () => {
    await tryit(() => unlink(path))();
    await tryit(() => handle.close())();
  };
};
