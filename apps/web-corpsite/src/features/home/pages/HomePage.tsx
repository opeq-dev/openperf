import {
  IconActivityHeartbeat,
  IconBell,
  IconBrandGithub,
  IconBug,
  IconLogs,
  IconRobot,
  IconTimeline,
} from "@tabler/icons-react";
import { Link } from "@tanstack/react-router";
import { cn } from "cn";
import { Card } from "fumadocs-ui/components/card";
import { buttonVariants } from "fumadocs-ui/components/ui/button";

import { SiteLayout } from "@/components/site-layout";
import { GITHUB_URL } from "@/constants";

const FEATURES = [
  {
    icon: IconBug,
    title: "Errors",
    description: "Grouped by cause, symbolicated with source maps and tied to releases.",
  },
  {
    icon: IconTimeline,
    title: "Traces",
    description: "Follow a request across services, span by span.",
  },
  {
    icon: IconLogs,
    title: "Logs",
    description: "Search application logs next to the traces that produced them.",
  },
  {
    icon: IconActivityHeartbeat,
    title: "Performance",
    description: "Web Vitals, Apdex and slow transactions for every release.",
  },
  {
    icon: IconBell,
    title: "Alerts",
    description: "Rules that notify your team when something breaks.",
  },
  {
    icon: IconRobot,
    title: "MCP server",
    description: "Give AI agents access to errors, traces and logs.",
  },
];

export const HomePage = () => (
  <SiteLayout>
    <div
      className={cn("mx-auto flex w-full max-w-5xl flex-1 flex-col gap-16 px-6 py-16", "md:py-24")}
    >
      <section className="flex flex-col items-start gap-6">
        <p className="font-mono text-sm font-medium text-fd-primary">Open source · Self-hosted</p>
        <h1 className={cn("max-w-3xl text-4xl leading-none font-bold", "md:text-6xl")}>
          Compact observability for your applications
        </h1>
        <p className="max-w-2xl text-lg text-fd-muted-foreground">
          Errors, traces, logs and performance in one dashboard. OpenPerf speaks OpenTelemetry and
          runs on your own infrastructure.
        </p>
        <div className="flex flex-wrap gap-3">
          <Link
            className={cn(buttonVariants({ variant: "primary" }), "px-4")}
            params={{ _splat: "" }}
            to="/docs/$"
          >
            Read the docs
          </Link>
          <a
            className={cn(buttonVariants({ variant: "secondary" }), "gap-2 px-4")}
            href={GITHUB_URL}
            rel="noreferrer"
            target="_blank"
          >
            <IconBrandGithub className="size-4" />
            View on GitHub
          </a>
        </div>
      </section>
      <section className={cn("grid gap-3", "sm:grid-cols-2", "lg:grid-cols-3")}>
        {FEATURES.map((feature) => (
          <Card
            description={feature.description}
            icon={<feature.icon />}
            key={feature.title}
            title={feature.title}
          />
        ))}
      </section>
    </div>
    <footer className="border-t">
      <div className="mx-auto flex w-full max-w-5xl flex-wrap items-center justify-between gap-3 p-6 text-sm text-fd-muted-foreground">
        <p>OpenPerf is open source under Apache 2.0.</p>
        <a href={GITHUB_URL} rel="noreferrer" target="_blank">
          GitHub
        </a>
      </div>
    </footer>
  </SiteLayout>
);
