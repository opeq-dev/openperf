export const toDsn = (origin: string, ingestKey: string) => {
  const url = new URL(origin);
  url.username = ingestKey;

  return url.toString().replace(/\/$/u, "");
};
