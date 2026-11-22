import { useLingui } from "@lingui/react/macro";
import { List, Select } from "@openperf/deft";
import { z } from "zod";

import { InlineTextField } from "@/components/inline-text-field";
import { useOrganizationRole } from "@/features/organizations/hooks";
import { getErrorMessage, type ProjectSummary, zProjectUpdate } from "@/libs/api";

import { QUERY_FILTER_STARTER_PARAMS } from "../../constants";
import { useProjectUpdate } from "../../hooks";

const paramsInputSchema = z
  .string()
  .transform((value) =>
    value
      .split("\n")
      .map((name) => name.trim())
      .filter(Boolean),
  )
  .pipe(zProjectUpdate.shape.filteredQueryParams.unwrap().unwrap());

interface ProjectQueryFilterFieldsProps {
  project: ProjectSummary;
}

export const ProjectQueryFilterFields = ({ project }: ProjectQueryFilterFieldsProps) => {
  const { i18n, t } = useLingui();
  const role = useOrganizationRole();
  const updatePreset = useProjectUpdate(project.id);
  const updateParams = useProjectUpdate(project.id, "inline");
  const preset = project.filteredQueryParams === null ? "recommended" : "custom";
  const items = [
    { value: "recommended", label: t`Recommended` },
    { value: "custom", label: t`Custom` },
  ];

  return (
    <>
      <List.Field
        description={t`Which query parameters have their values replaced with FILTERED in stored URLs.`}
        htmlFor="project-query-filter"
        label={t`Query filter`}
      >
        <Select.Root
          disabled={!role.canManage || updatePreset.isPending}
          items={items}
          onValueChange={(next: null | string) => {
            if (next !== null && next !== preset) {
              updatePreset.mutate({
                filteredQueryParams: next === "custom" ? QUERY_FILTER_STARTER_PARAMS : null,
              });
            }
          }}
          value={preset}
        >
          <Select.Trigger
            className="w-full justify-between"
            id="project-query-filter"
            variant="field"
          />
          <Select.Content>
            {items.map((item) => (
              <Select.Item key={item.value} value={item.value}>
                {item.label}
              </Select.Item>
            ))}
          </Select.Content>
        </Select.Root>
      </List.Field>
      {project.filteredQueryParams !== null && (
        <List.Field
          description={t`One name per line, up to 50. Only these parameters are filtered.`}
          htmlFor="project-filtered-params"
          label={t`Filtered query parameters`}
          layout="stacked"
        >
          <InlineTextField
            disabled={!role.canManage}
            font="mono"
            getErrorMessage={(error) => getErrorMessage(error, i18n)}
            id="project-filtered-params"
            multiline={true}
            onCommit={(names) =>
              updateParams.mutateAsync({ filteredQueryParams: paramsInputSchema.parse(names) })
            }
            placeholder="access_token"
            rows={6}
            validate={(names) => {
              return paramsInputSchema.safeParse(names).success
                ? undefined
                : t`Enter one name per line, up to 50 names of 64 characters`;
            }}
            value={project.filteredQueryParams.join("\n")}
            variant="field"
          />
        </List.Field>
      )}
    </>
  );
};
