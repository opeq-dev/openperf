export interface E2eContext {
  apiToken: string;
  cookie: string;
  organizationId: string;
  projects: Record<"browser" | "bun" | "node", E2eProject>;
  release: string;
}

interface E2eProject {
  dsn: string;
  id: string;
}
