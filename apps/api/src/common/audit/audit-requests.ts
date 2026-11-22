import { AsyncLocalStorage } from "node:async_hooks";

import type { AuthenticatedRequest } from "../auth";

export const auditRequests = new AsyncLocalStorage<AuthenticatedRequest>();
