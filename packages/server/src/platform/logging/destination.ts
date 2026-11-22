import { destination as createDestination } from "pino";

export const destination = createDestination({ sync: true });
