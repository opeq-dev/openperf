import type { HTMLAttributes } from "react";
import { type VariantProps } from "tailwind-variants";

import { cn } from "../../libs/tailwind";
import { calloutStyles } from "./calloutStyles";
import { CalloutToneContext } from "./CalloutToneContext";

export interface CalloutProps
  extends HTMLAttributes<HTMLDivElement>, VariantProps<typeof calloutStyles> {}

export const Callout = ({ children, className, tone, ...props }: CalloutProps) => {
  const { root } = calloutStyles({ tone });

  return (
    <CalloutToneContext value={tone ?? "neutral"}>
      <div
        role={tone === "danger" ? "alert" : undefined}
        {...props}
        className={cn(root(), className)}
        data-slot="callout"
      >
        {children}
      </div>
    </CalloutToneContext>
  );
};
