import type { AlertMessage } from "../../types";

export const buildTestAlertMessage = (overrides: Partial<AlertMessage> = {}): AlertMessage => ({
  title: "New error: TypeError",
  summary: "Cannot read properties of undefined",
  summaryFormat: "code",
  fields: [],
  context: "OpenPerf",
  url: "https://app.test/errors/1",
  tone: "firing",
  ...overrides,
});
