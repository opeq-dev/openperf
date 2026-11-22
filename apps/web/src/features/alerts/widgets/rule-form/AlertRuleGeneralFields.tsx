import { useLingui } from "@lingui/react/macro";
import { Input, List, Section, Select } from "@openperf/deft";

import { useOrganization } from "@/providers/organization-provider";

import { AlertKindSelect } from "../../components";
import type { AlertRuleFormState } from "../../hooks";

interface AlertRuleGeneralFieldsProps {
  form: AlertRuleFormState;
  isNew: boolean;
  readOnly: boolean;
}

export const AlertRuleGeneralFields = ({ form, readOnly, isNew }: AlertRuleGeneralFieldsProps) => {
  const { t } = useLingui();
  const { projects } = useOrganization();
  const items = projects.map((project) => ({ value: project.id, label: project.name }));

  return (
    <Section.Root>
      <Section.Header>
        <Section.Title>{t`Alert`}</Section.Title>
      </Section.Header>
      <List.Root>
        <List.Field htmlFor="alert-name" label={t`Name`}>
          <Input.Root
            disabled={readOnly}
            id="alert-name"
            maxLength={120}
            onChange={(event) => form.setValue("name", event.target.value)}
            placeholder={t`Checkout errors`}
            required={true}
            value={form.values.name}
            variant="field"
          />
        </List.Field>
        <List.Field htmlFor="alert-project" label={t`Project`}>
          <Select.Root
            disabled={readOnly || !isNew}
            items={items}
            onValueChange={(projectId: null | string) => {
              if (projectId) {
                form.setValue("projectId", projectId);
                form.setValue("environments", []);
              }
            }}
            value={form.values.projectId}
          >
            <Select.Trigger className="w-full justify-between" id="alert-project" variant="field" />
            <Select.Content>
              {items.map((item) => (
                <Select.Item key={item.value} value={item.value}>
                  {item.label}
                </Select.Item>
              ))}
            </Select.Content>
          </Select.Root>
        </List.Field>
        <List.Field htmlFor="alert-kind" label={t`When`}>
          <AlertKindSelect
            disabled={readOnly}
            id="alert-kind"
            onValueChange={(next) => form.setValue("kind", next)}
            value={form.values.kind}
            variant="field"
          />
        </List.Field>
      </List.Root>
    </Section.Root>
  );
};
