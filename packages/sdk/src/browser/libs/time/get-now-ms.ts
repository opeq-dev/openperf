import { toEpochMs } from "./to-epoch-ms";

export const getNowMs = (): number => toEpochMs(performance.now());
