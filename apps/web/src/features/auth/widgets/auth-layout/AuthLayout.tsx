import { Backdrop, Logo, Standalone } from "@openperf/deft";
import type { ReactNode } from "react";

import { ThemeToggle } from "@/widgets/theme-toggle";

interface AuthLayoutProps {
  children: ReactNode;
}

export const AuthLayout = ({ children }: AuthLayoutProps) => (
  <Standalone.Root>
    <Backdrop.Root />
    <Standalone.Corner>
      <ThemeToggle />
    </Standalone.Corner>
    <Logo.Particles className="h-44 w-screen shrink-0 self-center" />
    {children}
  </Standalone.Root>
);
