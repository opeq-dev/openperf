import type { ReleaseProjectRow } from "../../types";

export const buildTestReleaseComponent = (
  overrides: Partial<ReleaseProjectRow> & Pick<ReleaseProjectRow, "version">,
): ReleaseProjectRow => ({
  id: `web-${overrides.version}`,
  releaseId: `release-${overrides.version}`,
  projectId: "web",
  ref: null,
  createdAt: new Date("2026-09-27T00:00:00.000Z"),
  updatedAt: new Date("2026-09-27T00:00:00.000Z"),
  ...overrides,
});
