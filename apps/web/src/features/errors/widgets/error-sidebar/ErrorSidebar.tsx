import { useLingui } from "@lingui/react/macro";
import { Property } from "@openperf/deft";
import { IconWorld } from "@tabler/icons-react";

import { BrandLogo } from "@/components/brand-logo";
import { providerMeta } from "@/features/integrations/constants";
import type { ErrorGroupDetail, ErrorStatsData } from "@/libs/api";

import type { ErrorTriage } from "../../hooks";
import { ErrorSidebarActivity } from "./ErrorSidebarActivity";
import { ErrorSidebarProject } from "./ErrorSidebarProject";
import { ErrorSidebarProperties } from "./ErrorSidebarProperties";

interface ErrorSidebarProps {
  error: ErrorGroupDetail;
  query: ErrorStatsData["query"];
  triage: ErrorTriage;
}

export const ErrorSidebar = ({ error, query, triage }: ErrorSidebarProps) => {
  const { t } = useLingui();
  const provider = error.issue ? providerMeta[error.issue.provider] : undefined;

  return (
    <>
      <ErrorSidebarProperties error={error} triage={triage} />
      <ErrorSidebarProject error={error} />

      {error.issue && provider && (
        <Property.Section heading={t`Issue`}>
          <Property.Link
            icon={<BrandLogo logo={provider.logo} />}
            render={
              <a
                aria-label={`${error.issue.identifier} ${error.issue.title}`}
                href={error.issue.url}
                rel="noreferrer"
                target="_blank"
              />
            }
            title={error.issue.title}
          >
            {error.issue.identifier} <span className="text-muted">{error.issue.title}</span>
          </Property.Link>
        </Property.Section>
      )}

      <ErrorSidebarActivity error={error} query={query} />

      {error.environments.length > 0 && (
        <Property.Section heading={t`Environments`}>
          {error.environments.map((environment) => (
            <Property.Root icon={<IconWorld />} key={environment}>
              {environment}
            </Property.Root>
          ))}
        </Property.Section>
      )}
    </>
  );
};
