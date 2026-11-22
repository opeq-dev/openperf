import type { IntegrationError } from "../../../integrations";

export type DeliveryOutcome =
  | { error: IntegrationError; skipped: null }
  | { error: null; skipped: null | string };
