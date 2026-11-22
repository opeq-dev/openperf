import type { HTMLAttributes } from "react";
import { use } from "react";

import { cn } from "../../libs/tailwind";
import { calloutStyles } from "./calloutStyles";
import { CalloutToneContext } from "./CalloutToneContext";

export const CalloutTitle = ({ className, ...props }: HTMLAttributes<HTMLParagraphElement>) => {
  const tone = use(CalloutToneContext);

  return (
    <p
      {...props}
      className={cn(calloutStyles({ tone }).heading(), className)}
      data-slot="callout-title"
    />
  );
};
