import { Tooltip } from "@openperf/deft";
import type { ReactNode } from "react";

interface ErrorTooltipProps {
  children: ReactNode;
  error: null | string;
}

export const ErrorTooltip = ({ error, children }: ErrorTooltipProps) =>
  error ? (
    <Tooltip.Root>
      <Tooltip.Trigger render={<span />}>{children}</Tooltip.Trigger>
      <Tooltip.Content className="max-w-sm" side="top">
        {error}
      </Tooltip.Content>
    </Tooltip.Root>
  ) : (
    children
  );
