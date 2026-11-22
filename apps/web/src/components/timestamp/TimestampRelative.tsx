import { useLingui } from "@lingui/react";

import { useNow } from "@/hooks";
import { formatRelativeTime, type RelativeDisplay } from "@/libs/format";

interface TimestampRelativeProps {
  display: RelativeDisplay;
  time: number;
}

export const TimestampRelative = ({ time, display }: TimestampRelativeProps) =>
  formatRelativeTime({ elapsed: useNow() - time, display, i18n: useLingui().i18n });
