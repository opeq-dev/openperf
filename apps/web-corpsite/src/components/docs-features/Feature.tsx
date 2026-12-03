import { IconChevronRight } from "@tabler/icons-react";
import { cn } from "cn";
import type { ReactNode } from "react";

interface FeatureProps {
  children?: ReactNode;
  summary: ReactNode;
  title: string;
}

export const Feature = ({ children, summary, title }: FeatureProps) => {
  const head = (
    <>
      <span className="font-semibold text-fd-foreground">{title}</span>
      <span className="text-fd-foreground/75">{summary}</span>
    </>
  );

  return children ? (
    <details className="group rounded-xl border bg-fd-card">
      <summary
        className={cn(
          "flex cursor-pointer list-none flex-col gap-0.5 px-4 py-3",
          "[&::-webkit-details-marker]:hidden",
        )}
      >
        {head}
        <span
          className={cn(
            "mt-1 inline-flex items-center gap-0.5 font-semibold text-fd-primary",
            "text-[0.8125rem]",
          )}
        >
          Details
          <IconChevronRight
            className={cn("size-3.5 transition-transform", "group-open:rotate-90")}
          />
        </span>
      </summary>
      <div
        className={cn(
          "border-t border-dashed px-4 py-3 text-fd-foreground/75",
          "[&_p]:my-0",
          "[&_p+p]:mt-2",
        )}
      >
        {children}
      </div>
    </details>
  ) : (
    <div className="flex flex-col gap-0.5 rounded-xl border bg-fd-card px-4 py-3">{head}</div>
  );
};
