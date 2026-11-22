import { logContextStorage } from "./log-context-storage";

export const getRequestId = () => logContextStorage.getStore()?.requestId ?? null;
