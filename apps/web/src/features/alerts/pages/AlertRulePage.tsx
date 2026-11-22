import { useSuspenseQuery } from "@tanstack/react-query";
import { useParams } from "@tanstack/react-router";

import { useOrganizationRole } from "@/features/organizations/hooks";
import { alertRuleFindOneOptions } from "@/libs/api";

import { AlertRuleSettings } from "../widgets";

export const AlertRulePage = () => {
  const params = useParams({ from: "/$organizationSlug/settings/organization/alerts/$ruleId" });
  const role = useOrganizationRole();
  const rule = useSuspenseQuery(alertRuleFindOneOptions({ path: { id: params.ruleId } }));

  return <AlertRuleSettings canManage={role.canManage} rule={rule.data} />;
};
