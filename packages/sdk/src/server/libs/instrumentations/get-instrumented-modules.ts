import type { Instrumentation, InstrumentationBase } from "@opentelemetry/instrumentation";

export const getInstrumentedModules = (instrumentations: Instrumentation[]): string[] => {
  return [
    ...new Set(
      instrumentations
        .filter((instrumentation): instrumentation is InstrumentationBase => {
          return "getModuleDefinitions" in instrumentation;
        })
        .flatMap((instrumentation) => instrumentation.getModuleDefinitions())
        .map((definition) => definition.name),
    ),
  ];
};
