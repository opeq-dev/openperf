import type { NestFastifyApplication } from "@nestjs/platform-fastify";
import type { InjectOptions } from "fastify";

interface BindTestRequestParams {
  app: NestFastifyApplication;
  headers: Record<string, string>;
}

export const bindTestRequest = ({ app, headers }: BindTestRequestParams) => {
  return (options: InjectOptions) => {
    return app.inject({ ...options, headers: { ...headers, ...options.headers } });
  };
};
