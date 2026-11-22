export const toMcpResourceUrl = (mcpOrigin: string) => new URL("/mcp", mcpOrigin).href;
