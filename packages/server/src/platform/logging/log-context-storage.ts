import { AsyncLocalStorage } from "node:async_hooks";

import type { LogContext } from "./types";

export const logContextStorage = new AsyncLocalStorage<LogContext>();
