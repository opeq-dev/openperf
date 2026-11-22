import { CLIENT_KEY } from "../../constants";
import type { Client } from "../../types";
import type { ClientHolder } from "./types";

export const setClient = (client: Client): void => {
  (globalThis as ClientHolder)[CLIENT_KEY] = client;
};
