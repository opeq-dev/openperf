import { timeout } from "radashi";

interface CheckAvailabilityParams {
  check: (signal: AbortSignal) => PromiseLike<unknown>;
  timeoutMs?: number;
}

export const checkAvailability = async ({
  check,
  timeoutMs = 2000,
}: CheckAvailabilityParams): Promise<boolean> => {
  const controller = new AbortController();

  try {
    await Promise.race([check(controller.signal), timeout(timeoutMs)]);
    return true;
  } catch {
    controller.abort();
    return false;
  }
};
