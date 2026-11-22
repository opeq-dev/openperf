import type { Predicate } from "./types";

export const buildProjectFilter = (projectIds: readonly string[]): Predicate => ({
  sql: `project_id IN {projectIds:Array(String)}`,
  parameters: { projectIds },
});
