import { Trans } from "@lingui/react/macro";
import { List, Section } from "@openperf/deft";
import type { ReactNode } from "react";

interface DangerZoneProps {
  children: ReactNode;
}

export const DangerZone = ({ children }: DangerZoneProps) => (
  <Section.Root>
    <Section.Header>
      <Section.Title className="text-danger">
        <Trans>Danger zone</Trans>
      </Section.Title>
    </Section.Header>
    <List.Root className="ring-1 ring-danger/20 ring-inset">{children}</List.Root>
  </Section.Root>
);
