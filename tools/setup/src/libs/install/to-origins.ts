export const toOrigins = (domain: string) => {
  return {
    dashboard: `https://${domain}`,
    api: `https://api.${domain}`,
    ingest: `https://ingest.${domain}`,
    mcp: `https://mcp.${domain}`,
  };
};
