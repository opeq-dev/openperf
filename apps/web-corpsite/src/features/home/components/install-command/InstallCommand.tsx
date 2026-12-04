import { IconCheck, IconCopy } from "@tabler/icons-react";
import { cn } from "cn";
import { useState } from "react";

import { SITE_ORIGIN } from "@/constants";

const INSTALL_COMMAND = `curl -fsSL ${SITE_ORIGIN}/install.sh | sh`;

export const InstallCommand = () => {
  const [copied, setCopied] = useState(false);

  return (
    <button
      aria-label="Copy install command"
      className={cn(
        "inline-flex max-w-full cursor-pointer items-center gap-3 rounded-lg border bg-fd-card px-4 py-2.5 font-mono text-xs text-fd-foreground transition-colors",
        "hover:bg-fd-muted",
        "sm:text-sm",
      )}
      onClick={() => {
        void navigator.clipboard.writeText(INSTALL_COMMAND).then(() => {
          setCopied(true);
          setTimeout(() => {
            setCopied(false);
          }, 1500);
        });
      }}
      type="button"
    >
      <span aria-hidden={true} className="text-fd-primary select-none">
        $
      </span>
      <code className="overflow-x-auto whitespace-nowrap">{INSTALL_COMMAND}</code>
      {copied ? (
        <IconCheck className="size-4 shrink-0 text-fd-primary" />
      ) : (
        <IconCopy className="size-4 shrink-0 text-fd-muted-foreground" />
      )}
    </button>
  );
};
