import { Backdrop, Standalone, StepProgress } from "@openperf/deft";
import type { ReactNode } from "react";

import { ThemeToggle } from "@/widgets/theme-toggle";

interface StandaloneLayoutProps {
  above?: ReactNode;
  children?: ReactNode;
  corner?: ReactNode;
  header?: ReactNode;
  steps?: { count: number; current: number };
}

export const StandaloneLayout = ({
  above,
  children,
  corner,
  header,
  steps,
}: StandaloneLayoutProps) => (
  <Standalone.Root>
    <Backdrop.Root />
    <Standalone.Corner>
      {corner}
      <ThemeToggle />
    </Standalone.Corner>
    {above}
    <Standalone.Panel aria-busy={!children}>
      <Standalone.Header>{header ?? <Standalone.Logo />}</Standalone.Header>
      {steps && <StepProgress.Root count={steps.count} current={steps.current} />}
      {children && <Standalone.Body>{children}</Standalone.Body>}
    </Standalone.Panel>
  </Standalone.Root>
);
