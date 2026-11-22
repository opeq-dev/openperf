import type { CLIENT_KEY } from "../../constants";
import type { Client } from "../../types";

export type ClientHolder = { [CLIENT_KEY]?: Client } & typeof globalThis;
