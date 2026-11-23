import { Drawer, Sidebar } from "@openperf/deft";
import { type HTMLAttributes, type ReactNode, useState } from "react";

import { cn } from "@/libs/tailwind";

import { PageLayoutAsideTrigger } from "./PageLayoutAsideTrigger";

interface PageLayoutProps extends HTMLAttributes<HTMLDivElement> {
  aside: ReactNode;
  header: ReactNode;
  toolbar: ReactNode;
}

export const PageLayout = ({ aside, className, header, toolbar, ...props }: PageLayoutProps) => {
  const [asideDrawer] = useState(() => Drawer.createHandle());

  return (
    <div className="flex flex-1 flex-col gap-3 py-5">
      <div className={cn("flex items-center gap-0.5 px-gutter", "max-md:px-inset")}>
        <Sidebar.Trigger size="sm" />
        <div className="min-w-0 flex-1">{toolbar}</div>
        <PageLayoutAsideTrigger drawer={asideDrawer} />
      </div>
      <div
        className={cn(
          "flex flex-1 flex-col",
          "xl:grid",
          "xl:items-start",
          "xl:grid-cols-[minmax(0,1fr)_--spacing(76)]",
        )}
      >
        <div
          className={cn(
            "mx-auto flex w-full max-w-320 min-w-0 flex-col gap-6 px-gutter",
            "max-md:px-inset",
          )}
        >
          <div className="flex flex-col gap-2">{header}</div>
          <div
            {...props}
            className={cn(
              "flex flex-col divide-y divide-subtle",
              "[&>*:not(:first-child)]:pt-5",
              "[&>*:not(:last-child)]:pb-5",
              className,
            )}
          />
        </div>
        <aside
          className={cn(
            "hidden flex-col gap-6 overflow-y-auto pr-gutter pl-8",
            "xl:sticky",
            "xl:top-5",
            "xl:flex",
            "xl:max-h-[calc(100svh-2.5rem)]",
          )}
        >
          {aside}
        </aside>
      </div>
      <Drawer.Root handle={asideDrawer}>
        <Drawer.Content className="xl:hidden">
          <div className="flex min-h-0 flex-1 flex-col gap-6 overflow-y-auto px-6 py-4">
            {aside}
          </div>
        </Drawer.Content>
      </Drawer.Root>
    </div>
  );
};
