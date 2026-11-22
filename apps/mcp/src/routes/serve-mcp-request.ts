import {
  createMcpHandler,
  isLegacyRequest,
  type McpServer,
  WebStandardStreamableHTTPServerTransport,
} from "@modelcontextprotocol/server";

interface ServeMcpRequestParams {
  createServer: () => McpServer;
  request: Request;
}

export const serveMcpRequest = async ({ createServer, request }: ServeMcpRequestParams) => {
  if (!(await isLegacyRequest(request))) {
    return createMcpHandler(createServer, { legacy: "reject", responseMode: "json" }).fetch(
      request,
    );
  }

  if (request.method !== "POST") {
    return Response.json(
      { jsonrpc: "2.0", error: { code: -32_000, message: "Method not allowed." }, id: null },
      { status: 405 },
    );
  }

  const server = createServer();
  const transport = new WebStandardStreamableHTTPServerTransport({
    sessionIdGenerator: undefined,
    enableJsonResponse: true,
  });

  await server.connect(transport);

  try {
    return await transport.handleRequest(request);
  } finally {
    await Promise.allSettled([transport.close(), server.close()]);
  }
};
