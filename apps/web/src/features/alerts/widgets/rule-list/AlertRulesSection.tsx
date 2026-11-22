import { useLingui } from "@lingui/react/macro";
import { Empty, List, Section } from "@openperf/deft";
import { useSuspenseQuery } from "@tanstack/react-query";

import { useOrganizationRole } from "@/features/organizations/hooks";
import { alertRuleFindAllOptions } from "@/libs/api";

import { AlertRuleListItem } from "./AlertRuleListItem";

export const AlertRulesSection = () => {
  const { t } = useLingui();
  const role = useOrganizationRole();
  const rules = useSuspenseQuery(alertRuleFindAllOptions());

  return (
    <Section.Root>
      {rules.data.length === 0 ? (
        <List.Root>
          <List.Empty>
            <Empty.Title>{t`No alerts yet`}</Empty.Title>
            <Empty.Description>
              {role.canManage
                ? t`Create an alert to hear about new errors, regressions, spikes or slow transactions.`
                : t`An owner or admin can create alerts for this organization.`}
            </Empty.Description>
          </List.Empty>
        </List.Root>
      ) : (
        <List.Root>
          {rules.data.map((rule) => (
            <AlertRuleListItem key={rule.id} rule={rule} />
          ))}
        </List.Root>
      )}
    </Section.Root>
  );
};
