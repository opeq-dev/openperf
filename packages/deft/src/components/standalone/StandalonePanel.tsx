import { cn } from "../../libs/tailwind";
import { Panel, type PanelProps } from "../panel";

export const StandalonePanel = ({ className, ...props }: PanelProps) => (
  <Panel.Root
    {...props}
    className={cn("gap-5 bg-overlay p-6", className)}
    data-slot="standalone-panel"
  />
);
