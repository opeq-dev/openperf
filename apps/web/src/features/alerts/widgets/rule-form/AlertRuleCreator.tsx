import { Trans } from "@lingui/react/macro";
import { Button } from "@openperf/deft";
import { Link, useNavigate } from "@tanstack/react-router";

import { useOrganization } from "@/providers/organization-provider";

import { emptyAlertRuleForm } from "../../constants";
import { useAlertRuleCreate, useAlertRuleForm } from "../../hooks";
import { toAlertRuleBody } from "../../libs";
import { AlertRuleForm } from "./AlertRuleForm";

export const AlertRuleCreator = () => {
  const navigate = useNavigate();
  const { projects } = useOrganization();
  const form = useAlertRuleForm({ ...emptyAlertRuleForm, projectId: projects[0]?.id ?? "" });
  const create = useAlertRuleCreate();

  return (
    <AlertRuleForm
      form={form}
      isNew={true}
      onSubmit={() =>
        create.mutate(toAlertRuleBody(form.values), {
          onSuccess: (rule) =>
            void navigate({
              from: "/$organizationSlug",
              to: "/$organizationSlug/settings/organization/alerts/$ruleId",
              params: { ruleId: rule.id },
              replace: true,
            }),
        })
      }
      readOnly={false}
    >
      <div className="flex justify-end gap-2">
        <Button.Root
          render={
            <Link from="/$organizationSlug" to="/$organizationSlug/settings/organization/alerts" />
          }
          variant="ghost"
        >
          <Trans>Cancel</Trans>
        </Button.Root>
        <Button.Root
          disabled={!form.values.projectId || !form.values.name.trim()}
          loading={create.isPending || create.isSuccess}
          type="submit"
          variant="primary"
        >
          <Trans>Create alert</Trans>
        </Button.Root>
      </div>
    </AlertRuleForm>
  );
};
