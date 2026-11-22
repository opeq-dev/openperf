import type { HTMLAttributes } from "react";

import { cn } from "../../libs/tailwind";
import { Sidebar } from "../sidebar";

export const ShellRoot = ({ className, ...props }: HTMLAttributes<HTMLDivElement>) => (
  <Sidebar.Provider>
    <div
      {...props}
      className={cn("isolate flex min-h-svh bg-default", className)}
      data-slot="shell"
    />
  </Sidebar.Provider>
);
