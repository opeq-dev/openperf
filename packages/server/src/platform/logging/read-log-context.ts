import { logContextStorage } from "./log-context-storage";

export const readLogContext = () => logContextStorage.getStore();
