import { Trans } from "@lingui/react/macro";
import { Badge } from "@openperf/deft";

import { N_PLUS_ONE_THRESHOLD } from "../constants";

interface NPlusOneBadgeProps {
  perTransaction: number;
}

export const NPlusOneBadge = ({ perTransaction }: NPlusOneBadgeProps) =>
  perTransaction >= N_PLUS_ONE_THRESHOLD && (
    <Badge.Root tone="warning">
      <Trans>N+1</Trans>
    </Badge.Root>
  );
