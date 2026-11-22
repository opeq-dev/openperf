import { type HTMLAttributes, use } from "react";

import { cn } from "../../libs/tailwind";
import { WaterfallContext } from "./WaterfallContext";

interface WaterfallDetailsProps extends HTMLAttributes<HTMLDivElement> {
  depth?: number;
}

export const WaterfallDetails = ({
  children,
  className,
  depth = 0,
  ...props
}: WaterfallDetailsProps) => {
  const { density } = use(WaterfallContext);

  return (
    <div
      {...props}
      className={cn("relative z-10 -mx-3 bg-default px-3 py-1.5", className)}
      data-slot="waterfall-details"
    >
      <div
        className="flex flex-col gap-3 rounded-md bg-inset p-3"
        style={{ marginLeft: density === "tree" ? depth * 14 + 18 : depth * 16 }}
      >
        {children}
      </div>
    </div>
  );
};
