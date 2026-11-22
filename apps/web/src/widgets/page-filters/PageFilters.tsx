import { Trans, useLingui } from "@lingui/react/macro";
import { Button } from "@openperf/deft";
import { IconFilterOff } from "@tabler/icons-react";

import { ProjectAvatar } from "@/components/project-avatar";
import type { ProjectSummary } from "@/libs/api";
import { translateLabel } from "@/libs/i18n";
import type { PageQueryBuilder } from "@/libs/page-query";
import type { QueryMultiField } from "@/libs/query-expression";
import { useOrganization } from "@/providers/organization-provider";

import { FilterCheckList } from "./FilterCheckList";

const PRIMARY_ENVIRONMENT = "production";

interface PageFiltersProps {
  builder: Pick<
    PageQueryBuilder,
    "dirty" | "fields" | "filters" | "reset" | "setFilters" | "sources"
  >;
  projectTypes?: readonly ProjectSummary["type"][];
}

export const PageFilters = ({ builder, projectTypes }: PageFiltersProps) => {
  const { i18n } = useLingui();
  const { projects } = useOrganization();

  const buildItems = (field: QueryMultiField, selected: string[]) => {
    if (field.name === "projectIds") {
      return projects
        .filter(
          (project) =>
            !projectTypes ||
            projectTypes.includes(project.type) ||
            project.demo !== null ||
            selected.includes(project.id),
        )
        .toSorted((left, right) => left.name.localeCompare(right.name))
        .map((project) => ({
          icon: <ProjectAvatar project={project} />,
          label: project.name,
          value: project.id,
        }));
    }

    const options = (field.options ?? builder.sources?.[field.name]?.options ?? []).map(
      (option) => ({ label: translateLabel(option.label, i18n), value: option.value }),
    );
    const items = [
      ...options,
      ...selected
        .filter((value) => options.every((option) => option.value !== value))
        .map((value) => ({ label: value, value })),
    ];

    return field.name === "environment"
      ? items.toSorted(
          (left, right) =>
            Number(right.value === PRIMARY_ENVIRONMENT) -
              Number(left.value === PRIMARY_ENVIRONMENT) || left.value.localeCompare(right.value),
        )
      : items;
  };

  return (
    <>
      {builder.fields
        .filter((field) => field.kind === "multi")
        .map((field) => {
          const selected = [builder.filters[field.name] ?? []].flat();

          return { field, items: buildItems(field, selected), selected };
        })
        .filter((list) => list.items.length > 0)
        .map((list) => (
          <FilterCheckList
            heading={translateLabel(list.field.label, i18n)}
            items={list.items}
            key={list.field.name}
            onChange={(values) => builder.setFilters({ [list.field.name]: values })}
            selected={list.selected}
          />
        ))}
      {builder.dirty && (
        <Button.Root className="self-start" onClick={builder.reset} size="sm" variant="ghost">
          <IconFilterOff />
          <Trans>Clear filters</Trans>
        </Button.Root>
      )}
    </>
  );
};
