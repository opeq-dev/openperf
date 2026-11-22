import { useLingui } from "@lingui/react/macro";

import { formatDecimal } from "@/libs/format";
import { cn } from "@/libs/tailwind";

import { N_PLUS_ONE_THRESHOLD } from "../constants";

interface PerTransactionProps {
  value: number;
}

export const PerTransaction = ({ value }: PerTransactionProps) => {
  const { i18n } = useLingui();

  return (
    <span className={cn(value >= N_PLUS_ONE_THRESHOLD && "font-medium text-warning")}>
      {formatDecimal({ value, fractionDigits: 1, i18n })}
    </span>
  );
};
