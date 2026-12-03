import { IconChevronRight } from "@tabler/icons-react";
import { cn } from "cn";
import type { ReactNode } from "react";

import { LIST_ITEM_CLASS } from "@/components/docs-list";

interface FeatureProps {
  children?: ReactNode;
  summary: ReactNode;
  title: string;
}

export const Feature = ({ children, summary, title }: FeatureProps) => {
  const head = (
    <>
      <span className="w-32 shrink-0 font-semibold text-fd-foreground">{title}</span>
      <span className="min-w-0 flex-1 text-fd-foreground/70">{summary}</span>
    </>
  );

  return children ? (
    <details className={cn(LIST_ITEM_CLASS, "group")}>
      <summary
        className={cn(
          "flex cursor-pointer list-none gap-x-3 gap-y-0.5",
          "max-sm:flex-col",
          "[&::-webkit-details-marker]:hidden",
        )}
      >
        {head}
        <IconChevronRight
          className={cn(
            "mt-1 size-4 shrink-0 text-fd-muted-foreground transition-transform",
            "max-sm:hidden",
            "group-open:rotate-90",
          )}
        />
      </summary>
      <div className={cn("pt-1.5 text-fd-foreground/70", "sm:pl-35", "[&_p+p]:mt-2")}>
        {children}
      </div>
    </details>
  ) : (
    <div className={cn(LIST_ITEM_CLASS, "flex gap-x-3 gap-y-0.5", "max-sm:flex-col")}>{head}</div>
  );
};
