import { Empty, Shell } from "@openperf/deft";
import type { ReactNode } from "react";

interface SettingsNotFoundProps {
  children: ReactNode;
}

export const SettingsNotFound = ({ children }: SettingsNotFoundProps) => (
  <>
    <Shell.Bar />
    <Empty.Root className="flex-1">
      <Empty.Title>{children}</Empty.Title>
    </Empty.Root>
  </>
);
