import { logEvent } from "../otlp";

export const logEventSchema = logEvent.meta({ id: "LogEvent" });
