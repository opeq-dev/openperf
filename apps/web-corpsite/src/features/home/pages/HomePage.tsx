import { Logo } from "@openperf/deft";
import { IconArrowRight, IconBrandGithub } from "@tabler/icons-react";
import { Link } from "@tanstack/react-router";
import { cn } from "cn";
import { buttonVariants } from "fumadocs-ui/components/ui/button";

import { SiteLayout } from "@/components/site-layout";
import { GITHUB_URL } from "@/constants";

import {
  CapabilitiesSection,
  HomeFooter,
  InstallCommand,
  InstrumentationSection,
  ProductShowcase,
  SelfHostSection,
} from "../components";

export const HomePage = () => (
  <SiteLayout>
    <div className="relative flex flex-1 flex-col overflow-x-clip">
      <div
        aria-hidden={true}
        className={cn(
          "pointer-events-none absolute inset-x-0 -top-14 -z-10 h-150",
          "bg-[radial-gradient(ellipse_60%_50%_at_50%_-10%,color-mix(in_srgb,var(--color-fd-primary)_14%,transparent),transparent_75%)]",
        )}
      />

      <div
        aria-hidden={true}
        className="pointer-events-none absolute inset-x-0 -top-14 -z-10 flex justify-center overflow-hidden"
      >
        <Logo.Particles
          className={cn(
            "h-60 w-full max-w-4xl text-fd-primary opacity-35",
            "sm:h-72",
            "dark:opacity-42",
            "mask-[linear-gradient(to_bottom,black_45%,transparent_100%)]",
          )}
        />
      </div>

      <section
        className={cn(
          "relative mx-auto flex w-full max-w-6xl flex-col gap-12 px-6 pt-24 pb-20",
          "sm:pt-32",
          "md:pb-24",
        )}
      >
        <div className="mx-auto flex w-full max-w-3xl flex-col items-center gap-6 text-center">
          <div className="inline-flex items-center gap-2 rounded-full border bg-fd-card px-3 py-1 font-mono text-xs text-fd-muted-foreground">
            <span className="size-1.5 rounded-full bg-fd-primary" />
            Open source · Self-hosted · Apache 2.0
          </div>
          <h1
            className={cn(
              "text-4xl font-bold tracking-tight text-balance",
              "leading-[1.06]",
              "sm:text-5xl",
              "lg:text-6xl",
            )}
          >
            Compact observability for your applications
          </h1>
          <p
            className={cn(
              "max-w-2xl text-base text-balance text-fd-muted-foreground",
              "sm:text-lg",
            )}
          >
            One command to install, OpenTelemetry in. Built on ClickHouse, with an MCP server that
            lets AI agents read your production errors.
          </p>
          <div className="flex flex-wrap items-center justify-center gap-3 pt-1">
            <Link
              className={cn(buttonVariants({ variant: "primary" }), "h-10 gap-2 px-5 text-sm")}
              params={{ _splat: "" }}
              to="/docs/$"
            >
              Get started
              <IconArrowRight className="size-4" />
            </Link>
            <a
              className={cn(buttonVariants({ variant: "secondary" }), "h-10 gap-2 px-5 text-sm")}
              href={GITHUB_URL}
              rel="noreferrer"
              target="_blank"
            >
              <IconBrandGithub className="size-4" />
              View on GitHub
            </a>
          </div>
          <div className="flex max-w-full flex-col items-center gap-2 pt-2">
            <InstallCommand />
            <p className="text-xs text-fd-muted-foreground">
              Any Linux host with Docker and 4 GB RAM
            </p>
          </div>
        </div>

        <ProductShowcase />
      </section>

      <CapabilitiesSection />
      <InstrumentationSection />
      <SelfHostSection />
    </div>

    <HomeFooter />
  </SiteLayout>
);
