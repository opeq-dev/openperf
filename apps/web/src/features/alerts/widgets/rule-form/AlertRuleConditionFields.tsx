import { useLingui } from "@lingui/react/macro";
import { List, Section, Select, Switch } from "@openperf/deft";
import { useQuery } from "@tanstack/react-query";
import { unique } from "radashi";

import { environmentListOptions } from "@/libs/api";
import { resolveTimeWindow } from "@/libs/time-window";

import { signalKinds } from "../../constants";
import type { AlertRuleFormState } from "../../hooks";
import { AlertRuleCooldownField } from "./AlertRuleCooldownField";
import { AlertRuleThresholdFields } from "./AlertRuleThresholdFields";

interface AlertRuleConditionFieldsProps {
  form: AlertRuleFormState;
  readOnly: boolean;
}

export const AlertRuleConditionFields = ({ form, readOnly }: AlertRuleConditionFieldsProps) => {
  const { t } = useLingui();
  const { from, to } = resolveTimeWindow({ search: {}, defaultRange: "30d" });

  const environments = useQuery({
    ...environmentListOptions({
      query: { from, to, projectIds: form.values.projectId ? [form.values.projectId] : [] },
    }),
    enabled: Boolean(form.values.projectId),
  });

  const names = unique([
    ...(environments.data?.environments ?? []),
    ...form.values.environments,
  ]).toSorted();

  const signal = signalKinds.includes(form.values.kind);

  return (
    <Section.Root>
      <Section.Header>
        <Section.Title>{t`Condition`}</Section.Title>
      </Section.Header>
      <List.Root>
        <List.Field
          description={
            !environments.isLoading && names.length === 0
              ? t`No environments reported yet. The alert watches the whole project.`
              : undefined
          }
          htmlFor="alert-environments"
          label={t`Environments`}
          layout="wrap"
        >
          <Select.Root
            disabled={readOnly || names.length === 0}
            items={names.map((name) => ({ value: name, label: name }))}
            multiple={true}
            onValueChange={(next: string[]) => form.setValue("environments", next)}
            value={form.values.environments}
          >
            <Select.Trigger
              className="w-full justify-between"
              id="alert-environments"
              placeholder={t`All environments`}
              variant="field"
            />
            <Select.Content>
              {names.map((name) => (
                <Select.Item key={name} value={name}>
                  {name}
                </Select.Item>
              ))}
            </Select.Content>
          </Select.Root>
        </List.Field>
        {!signal && <AlertRuleThresholdFields form={form} readOnly={readOnly} />}
        {form.values.kind !== "new_issue" && (
          <AlertRuleCooldownField form={form} readOnly={readOnly} />
        )}
        {!signal && (
          <List.Field
            description={t`Sends a resolved message when the value is back to normal.`}
            htmlFor="alert-recovery"
            label={t`Notify on recovery`}
          >
            <Switch.Root
              checked={form.values.notifyRecovery}
              disabled={readOnly}
              id="alert-recovery"
              onCheckedChange={(checked) => form.setValue("notifyRecovery", checked)}
            />
          </List.Field>
        )}
      </List.Root>
    </Section.Root>
  );
};
