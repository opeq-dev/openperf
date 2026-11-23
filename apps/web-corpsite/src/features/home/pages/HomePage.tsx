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

      <section
        className={cn(
          "relative mx-auto flex w-full max-w-6xl flex-col gap-12 px-6 pt-16 pb-20",
          "md:pt-24",
          "md:pb-24",
        )}
      >
        <div
          aria-hidden={true}
          className={cn(
            "pointer-events-none absolute inset-x-0 top-4 -z-10 flex justify-center overflow-hidden",
            "md:top-8",
          )}
        >
          <Logo.Particles
            className={cn(
              "h-80 w-full max-w-5xl text-fd-primary opacity-18",
              "sm:h-96",
              "dark:opacity-22",
              "mask-[radial-gradient(ellipse_75%_80%_at_50%_45%,black_30%,transparent_85%)]",
            )}
          />
        </div>

        <div className="mx-auto flex max-w-3xl flex-col items-center gap-6 text-center">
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
            Errors, traces, logs and performance in one dashboard. Built on OpenTelemetry and
            ClickHouse — runs on your own infrastructure.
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
