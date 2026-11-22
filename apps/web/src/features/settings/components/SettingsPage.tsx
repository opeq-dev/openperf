import { Breadcrumb, Sidebar } from "@openperf/deft";
import { Link, type LinkProps } from "@tanstack/react-router";
import type { ReactNode } from "react";

import { cn } from "@/libs/tailwind";

interface SettingsPageProps {
  actions?: ReactNode;
  children: ReactNode;
  count?: ReactNode;
  description?: ReactNode;
  footer?: ReactNode;
  parent?: { label: ReactNode; to: LinkProps["to"] };
  title: ReactNode;
}

export const SettingsPage = ({
  title,
  parent,
  count,
  description,
  actions,
  footer,
  children,
}: SettingsPageProps) => (
  <div className="min-w-0 flex-1">
    <div
      className={cn(
        "mx-auto flex w-full max-w-180 flex-col gap-8 px-inset py-6",
        "md:px-gutter",
        "md:py-8",
      )}
    >
      <header className="flex min-w-0 flex-wrap items-start justify-between gap-x-4 gap-y-3 px-4">
        <div className="flex min-w-0 grow basis-64 flex-col gap-1">
          <div className="flex min-w-0 items-center gap-2">
            <Sidebar.Trigger className="-ml-2" size="sm" />
            <Breadcrumb.Root>
              {parent && (
                <>
                  <Breadcrumb.Item render={<Link to={parent.to} />}>{parent.label}</Breadcrumb.Item>
                  <Breadcrumb.Separator />
                </>
              )}
              <Breadcrumb.Current>
                {title}
                {count !== undefined && (
                  <span className="ml-1.5 font-normal text-muted tabular-nums">{count}</span>
                )}
              </Breadcrumb.Current>
            </Breadcrumb.Root>
          </div>
          {description && (
            <p className="max-w-md text-body-md text-pretty wrap-anywhere text-muted">
              {description}
            </p>
          )}
        </div>
        {actions && <div className="flex shrink-0 items-center gap-2">{actions}</div>}
      </header>
      {children}
      {footer}
    </div>
  </div>
);
