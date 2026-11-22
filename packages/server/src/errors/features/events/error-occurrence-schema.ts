import { errorEvent } from "../../../otlp";

export const errorOccurrenceSchema = errorEvent.meta({ id: "ErrorOccurrence" });
