export const getGroupKey = (projectId: string, fingerprint: string) =>
  `${projectId}:${fingerprint}`;
