import { zIssueProvider } from "@/libs/api";

import type { IssueProviderId } from "../types";

export const isIssueProvider = (id: string): id is IssueProviderId =>
  zIssueProvider.safeParse(id).success;
