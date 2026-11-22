import type { LinkOptions } from "@tanstack/react-router";

import type { AuditEvent } from "@/libs/api";

interface GetAuditTargetLinkParams {
  event: AuditEvent;
  organizationSlug: string;
}

export const getAuditTargetLink = ({
  event,
  organizationSlug,
}: GetAuditTargetLinkParams): LinkOptions | null => {
  if (!event.target || event.action.endsWith(".deleted")) {
    return null;
  }

  const { id, type } = event.target;

  switch (type) {
    case "alert_rule": {
      return {
        to: "/$organizationSlug/settings/organization/alerts/$ruleId",
        params: { organizationSlug, ruleId: id },
      };
    }
    case "api_token": {
      return { to: "/$organizationSlug/settings/organization/api", params: { organizationSlug } };
    }
    case "error_group": {
      return { to: "/$organizationSlug/errors/$id", params: { organizationSlug, id } };
    }
    case "integration": {
      return {
        to: "/$organizationSlug/settings/organization/integrations",
        params: { organizationSlug },
      };
    }
    case "invitation":
    case "user": {
      return {
        to: "/$organizationSlug/settings/organization/members",
        params: { organizationSlug },
      };
    }
    case "organization": {
      return {
        to: "/$organizationSlug/settings/organization/general",
        params: { organizationSlug },
      };
    }
    case "project": {
      return {
        to: "/$organizationSlug/settings/organization/projects/$projectId",
        params: { organizationSlug, projectId: id },
      };
    }
    case "release": {
      return { to: "/$organizationSlug/releases/$id", params: { organizationSlug, id } };
    }
    case "webhook": {
      return {
        to: "/$organizationSlug/settings/organization/api/webhooks/$webhookId",
        params: { organizationSlug, webhookId: id },
      };
    }
    default: {
      return null;
    }
  }
};
