import { useLingui } from "@lingui/react/macro";

import { EmptyValue } from "@/components/empty-value";
import { formatPercent } from "@/libs/format";

import { getFailureRateTone } from "./getFailureRateTone";

interface FailureRateProps {
  value: null | number;
}

const toneClassNames = {
  danger: "text-danger",
  warning: "text-warning",
  muted: "text-muted",
} as const;

export const FailureRate = ({ value }: FailureRateProps) => {
  const { i18n } = useLingui();

  return value === null ? (
    <EmptyValue />
  ) : (
    <span className={toneClassNames[getFailureRateTone(value)]}>{formatPercent(value, i18n)}</span>
  );
};
