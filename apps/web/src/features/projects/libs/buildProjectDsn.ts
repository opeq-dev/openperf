interface BuildProjectDsnParams {
  dsn: string;
  ingestOrigin: string;
}

export const buildProjectDsn = (params: BuildProjectDsnParams) => {
  const { host, protocol } = new URL(params.ingestOrigin);
  return `${protocol}//${params.dsn}@${host}`;
};
