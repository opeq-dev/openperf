import type { CSSProperties, HTMLAttributes } from "react";

import { cn } from "../../libs/tailwind";

export interface KeyValueRootProps extends HTMLAttributes<HTMLDListElement> {
  keyWidth?: number;
}

export const KeyValueRoot = ({ className, keyWidth = 188, style, ...props }: KeyValueRootProps) => (
  <dl
    {...props}
    className={cn("flex flex-col text-body-md", className)}
    data-slot="key-value"
    style={{ "--key-value-width": `${keyWidth}px`, ...style } as CSSProperties}
  />
);
