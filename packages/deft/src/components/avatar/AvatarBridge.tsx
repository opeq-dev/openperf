import { IconCheck } from "@tabler/icons-react";
import type { HTMLAttributes, ReactNode } from "react";

import { cn } from "../../libs/tailwind";

export interface AvatarBridgeProps extends Omit<HTMLAttributes<HTMLDivElement>, "children"> {
  from: ReactNode;
  to: ReactNode;
}

const wireClassName = cn(
  "h-px w-9",
  "bg-size-[6px_1px]",
  "bg-[linear-gradient(90deg,var(--fg-subtle)_50%,transparent_50%)]",
);

export const AvatarBridge = ({ className, from, to, ...props }: AvatarBridgeProps) => (
  <div
    {...props}
    aria-hidden={true}
    className={cn("flex items-center gap-2.5", "[&>[data-slot=avatar]]:shadow-raised", className)}
    data-slot="avatar-bridge"
  >
    {from}
    <span className="flex items-center gap-2.5">
      <span className={wireClassName} />
      <span className="grid size-4.5 place-items-center rounded-full bg-accent-muted text-accent">
        <IconCheck className="size-3" stroke={2.25} />
      </span>
      <span className={wireClassName} />
    </span>
    {to}
  </div>
);
