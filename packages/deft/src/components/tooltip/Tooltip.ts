import { Tooltip as BaseTooltip } from "@base-ui/react/tooltip";

import { TooltipContent } from "./TooltipContent";

export const Tooltip = { ...BaseTooltip, Content: TooltipContent } as const;
