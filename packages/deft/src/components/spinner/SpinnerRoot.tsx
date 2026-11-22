import { useLingui } from "@lingui/react/macro";
import { IconLoader2, type IconProps } from "@tabler/icons-react";

import { cn } from "../../libs/tailwind";

export interface SpinnerProps extends IconProps {}

export const Spinner = ({ className, ...props }: SpinnerProps) => {
  const { t } = useLingui();

  return (
    <output aria-label={t`Loading`} className="contents">
      <IconLoader2 {...props} className={cn("size-4 animate-spin text-current", className)} />
    </output>
  );
};
