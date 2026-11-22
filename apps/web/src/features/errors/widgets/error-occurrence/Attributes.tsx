import { Trans, useLingui } from "@lingui/react/macro";
import { Button } from "@openperf/deft";
import { ATTR_USER_ID } from "@openperf/shared/attributes";
import { IconChevronRight } from "@tabler/icons-react";
import { useId, useState } from "react";

import { AttributeTree } from "@/features/attributes/components";
import type { ErrorOccurrence } from "@/libs/api";
import { formatNumber } from "@/libs/format";
import { cn } from "@/libs/tailwind";

interface AttributesProps {
  occurrence: Pick<ErrorOccurrence, "attributes" | "resourceAttributes" | "userId">;
}

export const Attributes = ({ occurrence }: AttributesProps) => {
  const { i18n } = useLingui();
  const [open, setOpen] = useState(false);
  const treeId = useId();
  const attributes = {
    ...occurrence.resourceAttributes,
    ...(occurrence.userId ? { [ATTR_USER_ID]: occurrence.userId } : {}),
    ...occurrence.attributes,
  };
  const count = Object.keys(attributes).length;

  return count > 0 ? (
    <section className="flex flex-col gap-2">
      <Button.Root
        aria-controls={treeId}
        aria-expanded={open}
        className="-ml-2 self-start"
        onClick={() => setOpen(!open)}
        size="sm"
        variant="ghost"
      >
        <IconChevronRight
          className={cn("transition-transform duration-150", open && "rotate-90")}
        />
        <Trans>All attributes</Trans>
        <span className="text-subtle tabular-nums">{formatNumber(count, i18n)}</span>
      </Button.Root>
      {open && <AttributeTree attributes={attributes} id={treeId} />}
    </section>
  ) : null;
};
