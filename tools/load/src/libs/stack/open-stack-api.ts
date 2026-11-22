import { STACK_API_URL, STACK_DASHBOARD_ORIGIN, STACK_DATABASE_URL } from "../../constants";
import type { ApiTarget } from "../../types";
import { openSession } from "../session";
import { seedStackProject } from "./seed-stack-project";

export const openStackApi = async (projectId: string): Promise<ApiTarget> => {
  await seedStackProject(projectId);

  return {
    apiUrl: STACK_API_URL,
    organizationId: projectId,
    cookie: await openSession({
      apiUrl: STACK_API_URL,
      databaseUrl: STACK_DATABASE_URL,
      organizationId: projectId,
      origin: STACK_DASHBOARD_ORIGIN,
    }),
  };
};
