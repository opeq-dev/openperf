import { SESSION_STORAGE_KEY } from "./constants";
import type { Session } from "./types";

export const writeSession = (session: Session): void => {
  try {
    sessionStorage.setItem(SESSION_STORAGE_KEY, JSON.stringify(session));
  } catch {}
};
