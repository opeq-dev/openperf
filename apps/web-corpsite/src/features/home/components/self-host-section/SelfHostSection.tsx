import {
  IconArrowRight,
  IconBrandGithub,
  IconDatabase,
  IconScale,
  IconServer,
} from "@tabler/icons-react";
import { Link } from "@tanstack/react-router";
import { cn } from "cn";
import { buttonVariants } from "fumadocs-ui/components/ui/button";

import { GITHUB_URL } from "@/constants";

const PRINCIPLES = [
  {
    icon: IconDatabase,
    title: "Built on proven stores",
    description:
      "ClickHouse for high-volume spans, errors and logs; PostgreSQL for inventory and alerts; Redis for ingest buffering.",
  },
  {
    icon: IconServer,
    title: "Self-hosted, zero lock-in",
    description:
      "Run on your own infrastructure with full control over retention, data residency and costs — no per-seat tiers.",
  },
  {
    icon: IconScale,
    title: "Apache 2.0 open source",
    description:
      "Inspect every service, contribute upstream, or automate workflows through the REST API, webhooks and MCP.",
  },
] as const;

export const SelfHostSection = () => (
  <section className="border-t">
    <div className={cn("mx-auto flex w-full max-w-6xl flex-col gap-12 px-6 py-20", "md:py-24")}>
      <div className={cn("grid gap-8", "md:grid-cols-3")}>
        {PRINCIPLES.map((principle) => (
          <div className="flex flex-col gap-2.5" key={principle.title}>
            <principle.icon className="size-5 text-fd-primary" />
            <h3 className="text-base font-semibold text-fd-foreground">{principle.title}</h3>
            <p className="text-sm leading-relaxed text-fd-muted-foreground">
              {principle.description}
            </p>
          </div>
        ))}
      </div>

      <div
        className={cn(
          "flex flex-col items-start justify-between gap-6 rounded-2xl border bg-fd-card p-8",
          "md:flex-row",
          "md:items-center",
          "md:p-10",
        )}
      >
        <div className="flex flex-col gap-2">
          <h2 className={cn("text-xl font-bold tracking-tight", "sm:text-2xl")}>
            Ready to connect your first app?
          </h2>
          <p className="max-w-xl text-sm text-fd-muted-foreground">
            Follow the quickstart to install the SDK, send a test error, and explore traces in
            minutes.
          </p>
        </div>
        <div className="flex flex-wrap gap-3">
          <Link
            className={cn(buttonVariants({ variant: "primary" }), "h-10 gap-2 px-5 text-sm")}
            params={{ _splat: "self-hosting/deploy" }}
            to="/docs/$"
          >
            Deploy guide
            <IconArrowRight className="size-4" />
          </Link>
          <a
            className={cn(buttonVariants({ variant: "secondary" }), "h-10 gap-2 px-5 text-sm")}
            href={GITHUB_URL}
            rel="noreferrer"
            target="_blank"
          >
            <IconBrandGithub className="size-4" />
            GitHub
          </a>
        </div>
      </div>
    </div>
  </section>
);
