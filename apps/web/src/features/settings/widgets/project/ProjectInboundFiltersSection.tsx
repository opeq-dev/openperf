import { useLingui } from "@lingui/react/macro";
import { List, Section, Switch } from "@openperf/deft";
import { inboundFilters } from "@openperf/shared";

import { useOrganizationRole } from "@/features/organizations/hooks";
import type { ProjectSummary } from "@/libs/api";

import { inboundFilterDescriptions, inboundFilterLabels } from "../../constants";
import { useProjectUpdate } from "../../hooks";
import { ProjectQueryFilterFields } from "./ProjectQueryFilterFields";

interface ProjectInboundFiltersSectionProps {
  project: ProjectSummary;
}

export const ProjectInboundFiltersSection = ({ project }: ProjectInboundFiltersSectionProps) => {
  const { i18n, t } = useLingui();
  const role = useOrganizationRole();
  const update = useProjectUpdate(project.id);

  return (
    <Section.Root>
      <Section.Header>
        <Section.Title>{t`Inbound filters`}</Section.Title>
      </Section.Header>
      <List.Root>
        {inboundFilters.map((filter) => (
          <List.Item key={filter}>
            <List.Header>
              <List.Label htmlFor={`project-inbound-filter-${filter}`}>
                {i18n._(inboundFilterLabels[filter])}
              </List.Label>
              <List.Description>{i18n._(inboundFilterDescriptions[filter])}</List.Description>
            </List.Header>
            <List.Control>
              <Switch.Root
                checked={project.inboundFilters.includes(filter)}
                disabled={!role.canManage || update.isPending}
                id={`project-inbound-filter-${filter}`}
                onCheckedChange={(next) =>
                  update.mutate({
                    inboundFilters: inboundFilters.filter((item) =>
                      item === filter ? next : project.inboundFilters.includes(item),
                    ),
                  })
                }
              />
            </List.Control>
          </List.Item>
        ))}
        <ProjectQueryFilterFields project={project} />
      </List.Root>
    </Section.Root>
  );
};
