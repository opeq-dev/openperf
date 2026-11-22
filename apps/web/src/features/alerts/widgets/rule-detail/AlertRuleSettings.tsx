import { Trans, useLingui } from "@lingui/react/macro";
import { omit } from "radashi";

import { Timestamp } from "@/components/timestamp";
import { UnsavedChangesBar } from "@/components/unsaved-changes-bar";
import { SettingsPage } from "@/features/settings/components";
import { useBlockUnsavedChanges, useUnsavedChanges } from "@/hooks";
import type { AlertRuleDetail } from "@/libs/api";

import { AlertRuleListStatus } from "../../components";
import { useAlertRuleForm, useAlertRuleUpdate } from "../../hooks";
import { getAlertRuleStatus, toAlertRuleBody, toAlertRuleFormValues } from "../../libs";
import { AlertRuleForm } from "../rule-form";
import { AlertEventsSection } from "./AlertEventsSection";
import { AlertRuleActions } from "./AlertRuleActions";
import { AlertRuleDangerZone } from "./AlertRuleDangerZone";

interface AlertRuleSettingsProps {
  canManage: boolean;
  rule: AlertRuleDetail;
}

export const AlertRuleSettings = ({ rule, canManage }: AlertRuleSettingsProps) => {
  const { t } = useLingui();
  const form = useAlertRuleForm(toAlertRuleFormValues(rule));
  const update = useAlertRuleUpdate(rule.id);
  const changes = useUnsavedChanges(form.dirty);
  useBlockUnsavedChanges(changes);

  return (
    <SettingsPage
      actions={
        <>
          <AlertRuleListStatus status={getAlertRuleStatus({ rule })} />
          {canManage && <AlertRuleActions rule={rule} />}
        </>
      }
      description={
        <>
          {rule.projectName}
          {rule.createdBy && (
            <>
              {" · "}
              <Trans>Created by {rule.createdBy.name}</Trans>
            </>
          )}
          {rule.lastTriggeredAt && (
            <>
              {" · "}
              <Trans>
                Last triggered <Timestamp date={rule.lastTriggeredAt} display="relative" />
              </Trans>
            </>
          )}
        </>
      }
      footer={
        canManage ? (
          <UnsavedChangesBar
            changes={changes}
            disabled={!form.values.name.trim()}
            form="alert-rule-form"
            onDiscard={form.reset}
            pending={update.isPending}
            saveLabel={<Trans>Save alert</Trans>}
          />
        ) : null
      }
      parent={{ label: t`Alerts`, to: "/$organizationSlug/settings/organization/alerts" }}
      title={rule.name}
    >
      <AlertRuleForm
        form={form}
        id="alert-rule-form"
        isNew={false}
        onSubmit={() => update.mutate(omit(toAlertRuleBody(form.values), ["projectId"]))}
        readOnly={!canManage}
      />
      <AlertEventsSection events={rule.events} />
      {canManage && <AlertRuleDangerZone rule={rule} />}
    </SettingsPage>
  );
};
