import { useLingui } from "@lingui/react/macro";
import { toastManager } from "@openperf/deft";
import { useMutation } from "@tanstack/react-query";

import { alertRuleUpdate, type AlertRuleUpdate, matchOperation } from "@/libs/api";
import { useDateTimeOptions } from "@/providers/preferences-provider";

export const useAlertRuleUpdate = (ruleId: string) => {
  const { t, i18n } = useLingui();
  const dateTime = useDateTimeOptions();

  return useMutation({
    mutationFn: async (body: AlertRuleUpdate) => {
      const { data } = await alertRuleUpdate({ path: { id: ruleId }, body, throwOnError: true });
      return data;
    },
    onSuccess: (rule, body) => {
      if (body.enabled !== undefined) {
        toastManager.add({
          id: `alert-state:${ruleId}`,
          ...(body.enabled
            ? { title: t`Alert enabled`, description: t`It checks its condition again.` }
            : {
                title: t`Alert disabled`,
                description: t`It stops checking and sends no notifications.`,
              }),
        });

        return;
      }

      if (body.mutedUntil !== undefined) {
        toastManager.add({
          id: `alert-mute:${ruleId}`,
          ...(body.mutedUntil
            ? {
                title: t`Alert muted`,
                description: t`Notifications resume ${new Intl.DateTimeFormat(i18n.locale, { dateStyle: "medium", timeStyle: "short", hourCycle: dateTime.hourCycle, timeZone: dateTime.timeZone }).format(new Date(body.mutedUntil))}.`,
              }
            : { title: t`Alert unmuted`, description: t`Notifications are sent again.` }),
        });

        return;
      }

      toastManager.add({
        id: `alert-saved:${ruleId}`,
        title: t`Alert saved`,
        description: rule.name,
      });
    },
    meta: {
      errorTitle: t`Could not save alert`,
      invalidates: matchOperation("alertRuleFindAll", "alertRuleFindOne", "integrationFindAll"),
    },
  });
};
