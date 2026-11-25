import { getCorsHeaders } from "./get-cors-headers";

interface CreateJsonErrorParams {
  message: string;
  request: Request;
  retryAfterMs?: number;
  status: number;
}

export const createJsonError = ({
  status,
  message,
  request,
  retryAfterMs,
}: CreateJsonErrorParams): Response => {
  return Response.json(
    { statusCode: status, message },
    {
      status,
      headers: {
        ...getCorsHeaders(request),
        ...(retryAfterMs === undefined
          ? {}
          : { "retry-after": String(Math.max(1, Math.ceil(retryAfterMs / 1000))) }),
      },
    },
  );
};
