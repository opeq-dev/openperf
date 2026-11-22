import type { MessageDescriptor } from "@lingui/core";
import { msg } from "@lingui/core/macro";
import { useLingui } from "@lingui/react/macro";
import { Property, Select } from "@openperf/deft";
import {
  IconAlertCircle,
  IconAlertTriangle,
  IconFlame,
  IconShieldCheck,
  IconShieldX,
  type TablerIcon,
} from "@tabler/icons-react";

import type { ErrorGroupDetail, ErrorGroupStatus, ErrorLevel } from "@/libs/api";
import { errorStatusLabels, handledStateLabels } from "@/libs/vocabulary";

import { errorStatusIcons } from "../../constants";
import type { ErrorTriage } from "../../hooks";

const levelMeta: Record<
  ErrorLevel,
  { className: string; icon: TablerIcon; label: MessageDescriptor }
> = {
  fatal: { icon: IconFlame, className: "text-danger", label: msg`Fatal` },
  error: { icon: IconAlertCircle, className: "text-danger", label: msg`Error` },
  warn: { icon: IconAlertTriangle, className: "text-warning", label: msg`Warning` },
};

const statusOrder: ErrorGroupStatus[] = [
  "unresolved",
  "regressed",
  "resolved",
  "archived",
  "ignored",
];

interface ErrorSidebarPropertiesProps {
  error: ErrorGroupDetail;
  triage: ErrorTriage;
}

export const ErrorSidebarProperties = ({ error, triage }: ErrorSidebarPropertiesProps) => {
  const { t, i18n } = useLingui();
  const StatusIcon = errorStatusIcons[error.status].icon;
  const LevelIcon = levelMeta[error.level].icon;
  const statuses = statusOrder
    .filter(
      (status) => status === error.status || triage.actions.some((action) => action.id === status),
    )
    .map((status) => ({ value: status, label: errorStatusLabels[status] }));

  return (
    <Property.Section heading={t`Properties`}>
      <Select.Root
        items={statuses}
        onValueChange={(next: ErrorGroupStatus | null) => {
          const action = triage.actions.find((item) => item.id === next);

          if (action) {
            triage.trigger(action, [error]);
          }
        }}
        value={error.status}
      >
        <Select.Trigger
          aria-label={t`Status`}
          className="max-w-full self-start"
          disabled={triage.pending}
          media={<StatusIcon className={errorStatusIcons[error.status].className} />}
          variant="ghost"
        />
        <Select.Content>
          {statuses.map((status) => {
            const Icon = errorStatusIcons[status.value].icon;

            return (
              <Select.Item
                key={status.value}
                media={<Icon className={errorStatusIcons[status.value].className} />}
                value={status.value}
              >
                {status.label}
              </Select.Item>
            );
          })}
        </Select.Content>
      </Select.Root>
      <Property.Root icon={<LevelIcon className={levelMeta[error.level].className} />}>
        {i18n._(levelMeta[error.level].label)}
      </Property.Root>
      {error.handled !== null && (
        <Property.Root
          icon={error.handled ? <IconShieldCheck /> : <IconShieldX className="text-warning" />}
        >
          {handledStateLabels[error.handled ? "handled" : "unhandled"]}
        </Property.Root>
      )}
    </Property.Section>
  );
};
