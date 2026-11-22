import { useQuery } from "@tanstack/react-query";

import { integrationFindAllOptions } from "@/libs/api";

import { isIssueProvider } from "../libs";
import { type IssueIntegration } from "../types";

export const useIssueIntegrations = () =>
  useQuery({
    ...integrationFindAllOptions(),
    select: (data) => {
      return data.filter((integration): integration is IssueIntegration => {
        return isIssueProvider(integration.provider);
      });
    },
  });
