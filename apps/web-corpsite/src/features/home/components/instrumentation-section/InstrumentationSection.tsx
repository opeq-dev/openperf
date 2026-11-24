import { IconArrowRight, IconCheck } from "@tabler/icons-react";
import { Link } from "@tanstack/react-router";
import { cn } from "cn";

import { QuickstartSnippet } from "../quickstart-snippet";

const SDK_HIGHLIGHTS = [
  "Auto-instrumentation for Browser, Node.js 24.11.1+ and Bun",
  "Standard OTLP/HTTP ingest for Go, Rust, Python, Java and more",
  "Source map uploads and release tracking via the openperf CLI",
] as const;

export const InstrumentationSection = () => (
  <section className="border-t">
    <div
      className={cn(
        "mx-auto grid w-full max-w-6xl items-center gap-10 px-6 py-20",
        "md:py-24",
        "lg:grid-cols-12",
      )}
    >
      <div className={cn("flex flex-col gap-5", "lg:col-span-5")}>
        <p className="font-mono text-xs font-medium tracking-wide text-fd-primary uppercase">
          Instrumentation
        </p>
        <h2 className={cn("text-2xl font-bold tracking-tight", "sm:text-3xl")}>
          One SDK, or plain OpenTelemetry
        </h2>
        <p className="text-fd-muted-foreground">
          Add a single call before your app starts. Without a DSN, initialization is a no-op so
          local development stays noise-free.
        </p>
        <ul className="flex flex-col gap-2.5 text-sm text-fd-muted-foreground">
          {SDK_HIGHLIGHTS.map((highlight) => (
            <li className="flex items-start gap-2.5" key={highlight}>
              <IconCheck className="mt-0.5 size-4 shrink-0 text-fd-primary" />
              <span>{highlight}</span>
            </li>
          ))}
        </ul>
        <div className="flex flex-wrap gap-5 pt-1 text-sm font-medium">
          <Link
            className={cn(
              "inline-flex items-center gap-1 text-fd-foreground transition-colors",
              "hover:text-fd-primary",
            )}
            params={{ _splat: "sdk" }}
            to="/docs/$"
          >
            SDK reference
            <IconArrowRight className="size-3.5" />
          </Link>
          <Link
            className={cn(
              "inline-flex items-center gap-1 text-fd-muted-foreground transition-colors",
              "hover:text-fd-foreground",
            )}
            params={{ _splat: "instrument/opentelemetry" }}
            to="/docs/$"
          >
            OpenTelemetry guide
            <IconArrowRight className="size-3.5" />
          </Link>
        </div>
      </div>

      <div className="lg:col-span-7">
        <QuickstartSnippet />
      </div>
    </div>
  </section>
);
