import { useLingui } from "@lingui/react/macro";
import { Property } from "@openperf/deft";
import { IconBolt } from "@tabler/icons-react";

import { PlatformIcon } from "@/components/platform-icon";
import type { TransactionDetail } from "@/libs/api";
import { platformLabels } from "@/libs/vocabulary";

import { TransactionActivity } from "./TransactionActivity";
import { TransactionWebVitals } from "./TransactionWebVitals";

interface TransactionSidebarProps {
  detail: Pick<TransactionDetail, "op" | "platform" | "summary" | "vitals">;
}

export const TransactionSidebar = ({ detail }: TransactionSidebarProps) => {
  const { t } = useLingui();

  return (
    <>
      <Property.Section heading={t`Properties`}>
        <Property.Root icon={<IconBolt />}>{detail.op}</Property.Root>
        <Property.Root icon={<PlatformIcon platform={detail.platform} />}>
          {platformLabels[detail.platform]}
        </Property.Root>
      </Property.Section>

      {detail.vitals && <TransactionWebVitals vitals={detail.vitals} />}
      <TransactionActivity detail={detail} />
    </>
  );
};
