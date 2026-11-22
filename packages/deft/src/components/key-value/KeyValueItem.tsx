import { Fragment, type HTMLAttributes, type ReactNode } from "react";

import { cn } from "../../libs/tailwind";

export interface KeyValueItemProps extends HTMLAttributes<HTMLDivElement> {
  label: ReactNode;
}

export const KeyValueItem = ({ children, className, label, ...props }: KeyValueItemProps) => (
  <div
    {...props}
    className={cn("flex gap-4 leading-5.5", "max-md:flex-col", "max-md:gap-0", className)}
    data-slot="key-value-item"
  >
    <dt className={cn("shrink-0 wrap-break-word text-muted", "w-(--key-value-width)")}>
      {typeof label === "string"
        ? Array.from(label.matchAll(/[^.]+\.?|\./gu), (match) => (
            <Fragment key={match.index}>
              {match.index > 0 && <wbr />}
              {match[0]}
            </Fragment>
          ))
        : label}
    </dt>
    <dd className="min-w-0 break-all text-default">{children}</dd>
  </div>
);
