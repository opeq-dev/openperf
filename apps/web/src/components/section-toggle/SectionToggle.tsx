import { Trans, useLingui } from "@lingui/react/macro";
import { Button } from "@openperf/deft";

import { formatNumber } from "@/libs/format";

interface SectionToggleProps {
  section: { collapsible: boolean; expanded: boolean; toggle: () => void };
  total: number;
}

export const SectionToggle = ({ section, total }: SectionToggleProps) => {
  const { i18n } = useLingui();

  return section.collapsible ? (
    <Button.Root onClick={section.toggle} size="sm" variant="ghost">
      {section.expanded ? (
        <Trans>Show less</Trans>
      ) : (
        <Trans>Show all {formatNumber(total, i18n)}</Trans>
      )}
    </Button.Root>
  ) : null;
};
