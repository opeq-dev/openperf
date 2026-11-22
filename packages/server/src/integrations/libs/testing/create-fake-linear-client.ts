import { vi } from "vite-plus/test";

import type { LinearApi } from "../../providers/linear/types";

export const createFakeLinearClient = (overrides: Partial<LinearApi> = {}): LinearApi => ({
  organization: Promise.resolve({ id: "O1", name: "Acme", urlKey: "acme" }),
  teams: vi.fn<LinearApi["teams"]>(() => Promise.resolve({ nodes: [] })),
  createIssue: vi.fn<LinearApi["createIssue"]>(() =>
    Promise.resolve({ success: false, issue: undefined }),
  ),
  createAttachment: vi.fn<LinearApi["createAttachment"]>(() => Promise.resolve({ success: true })),
  ...overrides,
});
