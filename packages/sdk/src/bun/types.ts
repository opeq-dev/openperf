export interface BunRuntime {
  main: string;
  serve: (options: ServeOptions) => BunServer;
  version: string;
}

export interface BunServer {
  fetch: (request: Request | string) => Promise<Response> | Response;
  reload: (options: ServeOptions) => BunServer;
  requestIP(request: Request): { address: string } | null;
  stop(closeActiveConnections?: boolean): Promise<void>;
  readonly url: URL;
}

export type ServeHandler = (this: BunServer, request: Request, server?: BunServer) => unknown;

export interface ServeOptions {
  error?: (this: BunServer, error: Error) => unknown;
  fetch?: ServeHandler;
  port?: number;
  routes?: Record<string, unknown> | unknown[];
}
