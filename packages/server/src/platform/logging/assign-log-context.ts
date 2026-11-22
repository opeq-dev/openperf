import { logContextStorage } from "./log-context-storage";

export const assignLogContext = (fields: Record<string, unknown>) => {
  const context = logContextStorage.getStore();

  if (context) {
    Object.assign(context, fields);
  }
};
