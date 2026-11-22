export interface LogContext {
  [field: string]: unknown;
  requestId?: string;
}

export type Route = Partial<
  Record<"DELETE" | "GET" | "OPTIONS" | "PATCH" | "POST" | "PUT", RouteHandler>
>;

export type RouteHandler = (
  request: Request,
  server: Pick<Bun.Server<undefined>, "requestIP">,
) => Promise<Response> | Response;
