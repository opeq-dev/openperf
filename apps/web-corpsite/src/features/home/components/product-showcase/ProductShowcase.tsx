import {
  IconActivityHeartbeat,
  IconArrowRight,
  IconBug,
  IconGauge,
  IconLogs,
  IconTimeline,
} from "@tabler/icons-react";
import { Link } from "@tanstack/react-router";
import { cn } from "cn";
import { useState } from "react";

const VIEWS = [
  {
    id: "errors",
    label: "Errors",
    icon: IconBug,
    screenshot: "error-details",
    alt: "OpenPerf error details showing occurrences chart, symbolicated stack trace and linked trace waterfall",
    caption: "Grouped by cause, symbolicated with source maps, and linked to the request trace.",
    docSplat: "explore/errors",
  },
  {
    id: "traces",
    label: "Traces",
    icon: IconTimeline,
    screenshot: "trace-details",
    alt: "OpenPerf distributed trace waterfall spanning browser page load, API handler and SQL spans",
    caption: "Follow every request from browser pageload through backend services and SQL spans.",
    docSplat: "explore/traces",
  },
  {
    id: "backend",
    label: "Backend",
    icon: IconActivityHeartbeat,
    screenshot: "performance-backend",
    alt: "OpenPerf backend performance overview with p95 latency, Apdex, failure rate and server time breakdown",
    caption: "Track p95 latency, Apdex, failure rate and where server time is spent.",
    docSplat: "explore/backend-performance",
  },
  {
    id: "frontend",
    label: "Web Vitals",
    icon: IconGauge,
    screenshot: "performance-frontend",
    alt: "OpenPerf frontend performance overview with Web Vitals score, LCP, INP, CLS and slow pages",
    caption: "Measure real-user LCP, INP and CLS scores to pinpoint the slowest pages.",
    docSplat: "explore/frontend-performance",
  },
  {
    id: "logs",
    label: "Logs",
    icon: IconLogs,
    screenshot: "logs",
    alt: "OpenPerf structured logs viewer with volume sparklines and search filters",
    caption: "Search structured logs by project, environment and level alongside their traces.",
    docSplat: "explore/logs",
  },
] as const;

export const ProductShowcase = () => {
  const [activeId, setActiveId] = useState<(typeof VIEWS)[number]["id"]>(VIEWS[0].id);
  const active = VIEWS.find((view) => view.id === activeId) ?? VIEWS[0];

  return (
    <div className="flex flex-col gap-4">
      <div
        aria-label="Dashboard views"
        className="flex flex-wrap items-center justify-center gap-1.5"
        role="tablist"
      >
        {VIEWS.map((view) => {
          const isSelected = view.id === active.id;

          return (
            <button
              aria-selected={isSelected}
              className={cn(
                "inline-flex cursor-pointer items-center gap-1.5 rounded-lg border px-3 py-1.5 text-sm font-medium transition-colors",
                isSelected
                  ? "border-fd-primary/35 bg-fd-primary/10 text-fd-foreground"
                  : cn(
                      "border-transparent text-fd-muted-foreground",
                      "hover:bg-fd-muted/60",
                      "hover:text-fd-foreground",
                    ),
              )}
              key={view.id}
              onClick={() => {
                setActiveId(view.id);
              }}
              role="tab"
              type="button"
            >
              <view.icon className="size-4" />
              {view.label}
            </button>
          );
        })}
      </div>

      <div
        className={cn(
          "overflow-hidden rounded-2xl border p-2.5 shadow-sm",
          "bg-size-[14px_14px]",
          "bg-[radial-gradient(circle_at_center,var(--color-fd-border)_1px,transparent_1.5px)]",
          "sm:p-4",
        )}
      >
        <div className="relative aspect-16/10 overflow-hidden rounded-xl border bg-fd-card shadow-lg">
          {VIEWS.map((view) => {
            const isSelected = view.id === active.id;

            return (
              <div
                aria-hidden={!isSelected}
                className={cn(
                  "absolute inset-0 transition-opacity duration-200",
                  isSelected ? "opacity-100" : "pointer-events-none opacity-0",
                )}
                key={view.id}
              >
                <img
                  alt={view.alt}
                  className={cn("size-full object-cover object-top", "dark:hidden")}
                  loading={view.id === VIEWS[0].id ? "eager" : "lazy"}
                  src={`/screenshots/${view.screenshot}-light.webp`}
                />
                <img
                  alt={view.alt}
                  className={cn("hidden size-full object-cover object-top", "dark:block")}
                  loading={view.id === VIEWS[0].id ? "eager" : "lazy"}
                  src={`/screenshots/${view.screenshot}-dark.webp`}
                />
              </div>
            );
          })}
        </div>
      </div>

      <div className="flex flex-wrap items-center justify-between gap-2 px-1 text-sm text-fd-muted-foreground">
        <p>{active.caption}</p>
        <Link
          className={cn(
            "inline-flex items-center gap-1 font-medium text-fd-foreground transition-colors",
            "hover:text-fd-primary",
          )}
          params={{ _splat: active.docSplat }}
          to="/docs/$"
        >
          Explore {active.label.toLowerCase()}
          <IconArrowRight className="size-3.5" />
        </Link>
      </div>
    </div>
  );
};
