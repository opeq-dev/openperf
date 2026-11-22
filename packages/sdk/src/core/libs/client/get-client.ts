import { CLIENT_KEY } from "../../constants";
import type { Client } from "../../types";
import type { ClientHolder } from "./types";

export const getClient = (): Client | undefined => (globalThis as ClientHolder)[CLIENT_KEY];
