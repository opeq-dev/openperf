import {
  IconActivityHeartbeat,
  IconArrowRight,
  IconBell,
  IconBug,
  IconLogs,
  IconRobot,
  IconTimeline,
} from "@tabler/icons-react";
import { Link } from "@tanstack/react-router";
import { cn } from "cn";

const CAPABILITIES = [
  {
    icon: IconBug,
    title: "Errors",
    description:
      "Grouped by root cause, symbolicated with uploaded source maps, and tied directly to releases.",
    splat: "explore/errors",
  },
  {
    icon: IconTimeline,
    title: "Distributed traces",
    description:
      "Inspect end-to-end waterfalls from browser navigation through API handlers and database queries.",
    splat: "explore/traces",
  },
  {
    icon: IconLogs,
    title: "Structured logs",
    description:
      "Filter logs by level, environment and project right next to the traces that emitted them.",
    splat: "explore/logs",
  },
  {
    icon: IconActivityHeartbeat,
    title: "Performance & Web Vitals",
    description:
      "Monitor p95 latency, Apdex, slow transactions and real-user LCP, INP and CLS scores.",
    splat: "explore/backend-performance",
  },
  {
    icon: IconBell,
    title: "Releases & alerts",
    description:
      "Compare releases for regressions and route alerts to Slack, Discord, Telegram, Linear or webhooks.",
    splat: "respond/alerts",
  },
  {
    icon: IconRobot,
    title: "MCP server",
    description:
      "Give AI coding agents read access to production errors, traces and logs without leaving the editor.",
    splat: "automate/mcp-server",
  },
] as const;

export const CapabilitiesSection = () => (
  <section className="border-t">
    <div className={cn("mx-auto flex w-full max-w-6xl flex-col gap-10 px-6 py-20", "md:py-24")}>
      <div className="flex max-w-2xl flex-col gap-3">
        <p className="font-mono text-xs font-medium tracking-wide text-fd-primary uppercase">
          Capabilities
        </p>
        <h2 className={cn("text-2xl font-bold tracking-tight", "sm:text-3xl")}>
          Four signals connected on one screen
        </h2>
        <p className="text-fd-muted-foreground">
          Open an error and jump straight into the request waterfall and surrounding logs — no
          copy-pasting trace IDs across tools.
        </p>
      </div>

      <div
        className={cn(
          "grid gap-px overflow-hidden rounded-xl border bg-fd-border",
          "sm:grid-cols-2",
          "lg:grid-cols-3",
        )}
      >
        {CAPABILITIES.map((item) => (
          <Link
            className={cn(
              "group flex flex-col gap-3 bg-fd-background p-6 transition-colors",
              "hover:bg-fd-card",
            )}
            key={item.title}
            params={{ _splat: item.splat }}
            to="/docs/$"
          >
            <div className="flex items-center justify-between">
              <div className="flex size-9 items-center justify-center rounded-lg border bg-fd-card text-fd-primary">
                <item.icon className="size-4.5" />
              </div>
              <IconArrowRight
                className={cn(
                  "size-4 text-fd-muted-foreground/50 transition-transform",
                  "group-hover:translate-x-0.5",
                  "group-hover:text-fd-foreground",
                )}
              />
            </div>
            <h3 className="text-base font-semibold text-fd-foreground">{item.title}</h3>
            <p className="text-sm leading-relaxed text-fd-muted-foreground">{item.description}</p>
          </Link>
        ))}
      </div>
    </div>
  </section>
);
