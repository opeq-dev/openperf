export const toErrorGroupCacheTags = (projectIds: readonly string[]) =>
  projectIds.map((projectId) => `error-groups:${projectId}`);
