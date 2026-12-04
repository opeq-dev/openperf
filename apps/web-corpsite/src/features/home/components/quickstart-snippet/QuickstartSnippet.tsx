import { IconCheck, IconCopy } from "@tabler/icons-react";
import { cn } from "cn";
import { useState } from "react";

const SNIPPETS = [
  {
    id: "node",
    label: "Node.js",
    file: "instrument.mjs",
    command: "node --import ./instrument.mjs app.mjs",
    code: `import { init } from "@openperf/sdk/node";

init({
  dsn: "https://opf_…@ingest.example.com",
  release: process.env.APP_VERSION,
  environment: process.env.NODE_ENV,
});`,
  },
  {
    id: "browser",
    label: "Browser",
    file: "main.ts",
    command: "npm i @openperf/sdk",
    code: `import { init } from "@openperf/sdk/browser";

init({
  dsn: "https://opf_…@ingest.example.com",
  release: import.meta.env.VITE_APP_VERSION,
  environment: import.meta.env.MODE,
});`,
  },
  {
    id: "bun",
    label: "Bun",
    file: "instrument.ts",
    command: "bun --preload ./instrument.ts app.ts",
    code: `import { init } from "@openperf/sdk/node";

init({
  dsn: "https://opf_…@ingest.example.com",
  release: process.env.APP_VERSION,
  environment: process.env.NODE_ENV,
});`,
  },
  {
    id: "otlp",
    label: "OTLP",
    file: "env",
    command: "Any OpenTelemetry SDK or Collector",
    code: `export OTEL_EXPORTER_OTLP_ENDPOINT="https://ingest.example.com"
export OTEL_EXPORTER_OTLP_HEADERS="Authorization=Bearer%20opf_…"
export OTEL_EXPORTER_OTLP_PROTOCOL="http/protobuf"
export OTEL_TRACES_EXPORTER="otlp"
export OTEL_LOGS_EXPORTER="otlp"
export OTEL_METRICS_EXPORTER="none"`,
  },
] as const;

export const QuickstartSnippet = () => {
  const [activeId, setActiveId] = useState<(typeof SNIPPETS)[number]["id"]>(SNIPPETS[0].id);
  const [copied, setCopied] = useState(false);
  const active = SNIPPETS.find((snippet) => snippet.id === activeId) ?? SNIPPETS[0];

  const handleCopy = () => {
    void navigator.clipboard.writeText(active.code).then(() => {
      setCopied(true);
      setTimeout(() => {
        setCopied(false);
      }, 1500);
    });
  };

  return (
    <div className="overflow-hidden rounded-xl border bg-fd-card">
      <div className="flex items-center justify-between gap-2 border-b px-3 py-2">
        <div className="flex flex-wrap items-center gap-1" role="tablist">
          {SNIPPETS.map((snippet) => {
            const isSelected = snippet.id === active.id;

            return (
              <button
                aria-selected={isSelected}
                className={cn(
                  "cursor-pointer rounded-md px-2.5 py-1 text-xs font-medium transition-colors",
                  isSelected
                    ? "bg-fd-background text-fd-foreground shadow-xs"
                    : cn("text-fd-muted-foreground", "hover:text-fd-foreground"),
                )}
                key={snippet.id}
                onClick={() => {
                  setActiveId(snippet.id);
                  setCopied(false);
                }}
                role="tab"
                type="button"
              >
                {snippet.label}
              </button>
            );
          })}
        </div>
        <button
          aria-label="Copy snippet"
          className={cn(
            "inline-flex cursor-pointer items-center gap-1 rounded-md px-2 py-1 text-xs text-fd-muted-foreground transition-colors",
            "hover:bg-fd-muted",
            "hover:text-fd-foreground",
          )}
          onClick={handleCopy}
          type="button"
        >
          {copied ? (
            <IconCheck className="size-3.5 text-fd-primary" />
          ) : (
            <IconCopy className="size-3.5" />
          )}
          {copied ? "Copied" : "Copy"}
        </button>
      </div>

      <pre className="min-h-44 overflow-x-auto p-5 font-mono text-xs leading-relaxed text-fd-foreground">
        <code>{active.code}</code>
      </pre>

      <div className="flex flex-wrap items-center justify-between gap-2 border-t bg-fd-background/60 px-5 py-2.5 font-mono text-xs text-fd-muted-foreground">
        <span>{active.file}</span>
        <span>{active.command}</span>
      </div>
    </div>
  );
};
