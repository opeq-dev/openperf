import { Link } from "@tanstack/react-router";
import { cn } from "cn";

import { Logo } from "@/components/logo";
import { APP_NAME, GITHUB_URL } from "@/constants";

const DOC_LINKS = [
  { label: "Quickstart", splat: "" },
  { label: "Self-hosting", splat: "self-hosting" },
  { label: "How it works", splat: "how-it-works" },
  { label: "SDK", splat: "sdk" },
  { label: "OpenTelemetry", splat: "instrument/opentelemetry" },
] as const;

const REFERENCE_LINKS = [
  { label: "HTTP API", splat: "api" },
  { label: "MCP server", splat: "automate/mcp-server" },
  { label: "Alerts", splat: "respond/alerts" },
  { label: "Deft UI", splat: "deft" },
] as const;

export const HomeFooter = () => (
  <footer className="border-t">
    <div
      className={cn("mx-auto grid w-full max-w-6xl gap-10 px-6 py-12 text-sm", "md:grid-cols-12")}
    >
      <div className={cn("flex flex-col gap-3", "md:col-span-6")}>
        <div className="flex items-center gap-2">
          <Logo className="size-5 text-fd-primary" />
          <span className="text-base font-bold text-fd-foreground">{APP_NAME}</span>
        </div>
        <p className="max-w-sm text-fd-muted-foreground">
          Compact, self-hosted observability for application errors, traces, logs and performance.
        </p>
        <p className="font-mono text-xs text-fd-muted-foreground">
          Apache 2.0 · Open source by{" "}
          <a
            className={cn(
              "underline underline-offset-4 transition-colors",
              "hover:text-fd-foreground",
            )}
            href="https://opeq.dev"
            rel="noreferrer"
            target="_blank"
          >
            OpeqDev
          </a>
        </p>
      </div>

      <div className={cn("flex flex-col gap-2.5", "md:col-span-3")}>
        <p className="font-medium text-fd-foreground">Documentation</p>
        {DOC_LINKS.map((item) => (
          <Link
            className={cn(
              "w-fit text-fd-muted-foreground transition-colors",
              "hover:text-fd-foreground",
            )}
            key={item.label}
            params={{ _splat: item.splat }}
            to="/docs/$"
          >
            {item.label}
          </Link>
        ))}
      </div>

      <div className={cn("flex flex-col gap-2.5", "md:col-span-3")}>
        <p className="font-medium text-fd-foreground">Resources</p>
        {REFERENCE_LINKS.map((item) => (
          <Link
            className={cn(
              "w-fit text-fd-muted-foreground transition-colors",
              "hover:text-fd-foreground",
            )}
            key={item.label}
            params={{ _splat: item.splat }}
            to="/docs/$"
          >
            {item.label}
          </Link>
        ))}
        <a
          className={cn(
            "w-fit text-fd-muted-foreground transition-colors",
            "hover:text-fd-foreground",
          )}
          href={GITHUB_URL}
          rel="noreferrer"
          target="_blank"
        >
          GitHub
        </a>
      </div>
    </div>
  </footer>
);
