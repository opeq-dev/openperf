import { Trans, useLingui } from "@lingui/react/macro";
import { Button } from "@openperf/deft";
import { auditSources } from "@openperf/shared";
import { IconX } from "@tabler/icons-react";

import type { AuditLogSearch } from "../../api";
import {
  auditCategories,
  auditCategoryLabels,
  auditRangeLabels,
  auditRanges,
  auditSourceLabels,
} from "../../constants";
import { AuditFilterSelect } from "./AuditFilterSelect";

interface AuditLogFiltersProps {
  onChange: (patch: Partial<AuditLogSearch>) => void;
  search: AuditLogSearch;
}

export const AuditLogFilters = ({ onChange, search }: AuditLogFiltersProps) => {
  const { t, i18n } = useLingui();

  return (
    <div className="flex flex-wrap items-center gap-2 px-4">
      <AuditFilterSelect
        items={[
          { value: "all", label: t`All actions` },
          ...auditCategories.map((value) => ({
            value,
            label: i18n._(auditCategoryLabels[value]),
          })),
        ]}
        label={t`Action`}
        onValueChange={(next) =>
          onChange({ category: auditCategories.find((value) => value === next) })
        }
        value={search.category ?? "all"}
      />
      <AuditFilterSelect
        items={[
          { value: "all", label: t`All sources` },
          ...auditSources.map((value) => ({ value, label: i18n._(auditSourceLabels[value]) })),
        ]}
        label={t`Source`}
        onValueChange={(next) => onChange({ source: auditSources.find((value) => value === next) })}
        value={search.source ?? "all"}
      />
      <AuditFilterSelect
        items={auditRanges.map((value) => ({ value, label: i18n._(auditRangeLabels[value]) }))}
        label={t`Time range`}
        onValueChange={(range) => onChange({ range })}
        value={search.range ?? "30d"}
      />
      {search.actorId && (
        <Button.Root onClick={() => onChange({ actorId: undefined })} size="sm" variant="ghost">
          <Trans>One actor only</Trans>
          <IconX />
        </Button.Root>
      )}
    </div>
  );
};
