import { Trans, useLingui } from "@lingui/react/macro";
import { Button } from "@openperf/deft";
import type { ReactNode } from "react";

import type { UnsavedChangesState } from "@/hooks";
import { cn } from "@/libs/tailwind";

interface UnsavedChangesBarProps {
  changes: UnsavedChangesState;
  disabled?: boolean;
  form: string;
  onDiscard: () => void;
  pending?: boolean;
  saveLabel?: ReactNode;
}

export const UnsavedChangesBar = ({
  changes,
  form,
  onDiscard,
  pending = false,
  disabled = false,
  saveLabel,
}: UnsavedChangesBarProps) => {
  const { t } = useLingui();

  return changes.dirty ? (
    <div
      aria-label={t`Unsaved changes`}
      className={cn(
        "sticky bottom-5 z-30 mx-auto flex w-fit items-center gap-1 rounded-full bg-overlay py-1 pr-1 pl-3.5 text-body-md shadow-floating",
        changes.shakes > 0 && "motion-safe:animate-shake",
      )}
      key={changes.shakes}
      role="toolbar"
    >
      <span className="mr-2 font-medium whitespace-nowrap text-muted">
        <Trans>You have unsaved changes</Trans>
      </span>
      <Button.Root
        disabled={pending}
        onClick={onDiscard}
        shape="pill"
        size="sm"
        type="button"
        variant="ghost"
      >
        <Trans>Discard</Trans>
      </Button.Root>
      <Button.Root
        disabled={disabled}
        form={form}
        loading={pending}
        shape="pill"
        size="sm"
        type="submit"
        variant="primary"
      >
        {saveLabel ?? <Trans>Save</Trans>}
      </Button.Root>
    </div>
  ) : null;
};
