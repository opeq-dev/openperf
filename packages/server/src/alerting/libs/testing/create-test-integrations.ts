import { vi } from "vite-plus/test";

import type { Integrations } from "../../../integrations";

export const createTestIntegrations = (configured = true) => {
  const send = vi.fn(() => Promise.resolve());

  const integrations: Integrations = {
    alerts: () => (configured ? { send } : null),
    code: () => null,
    connect: () => null,
    inbound: () => null,
    issues: () => null,
    providers: [],
  };

  return { send, integrations };
};
