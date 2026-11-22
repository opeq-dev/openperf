export interface E2eContext {
  apiToken: string;
  cookie: string;
  ingestKey: string;
  organizationId: string;
  projectId: string;
  release: string;
}

declare module "vitest" {
  interface ProvidedContext {
    e2e: E2eContext;
  }
}
