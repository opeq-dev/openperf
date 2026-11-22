import type { HTMLAttributes } from "react";

import { cn, tv } from "../../libs/tailwind";

export type SeparatorProps = HTMLAttributes<HTMLElement>;

const separatorStyles = tv({
  slots: {
    root: "h-px shrink-0 border-0 bg-control-pressed",
    labelled: "flex items-center gap-3 text-body-sm text-muted",
    line: "h-px flex-1 bg-control-pressed",
  },
});

export const Separator = ({ children, className, ...props }: SeparatorProps) => {
  const { root, labelled, line } = separatorStyles();

  return children === undefined ? (
    <hr {...props} className={cn(root(), className)} data-slot="separator" />
  ) : (
    <div {...props} className={cn(labelled(), className)} data-slot="separator">
      <span aria-hidden={true} className={line()} />
      {children}
      <span aria-hidden={true} className={line()} />
    </div>
  );
};
