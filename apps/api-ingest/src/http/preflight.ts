import { getCorsHeaders } from "./get-cors-headers";

export const preflight = (request: Request) => {
  return new Response(null, {
    status: 204,
    headers: {
      ...getCorsHeaders(request),
      "access-control-allow-methods": "POST, OPTIONS",
      "access-control-allow-headers": "content-type, content-encoding, authorization",
      "access-control-max-age": "600",
    },
  });
};
