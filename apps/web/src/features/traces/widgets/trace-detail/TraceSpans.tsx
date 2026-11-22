import { useLingui } from "@lingui/react/macro";
import { Block } from "@openperf/deft";

import type { TraceDetail } from "@/libs/api";
import { useOrganization } from "@/providers/organization-provider";

import { TraceServices } from "./TraceServices";
import { TraceTree } from "./TraceTree";

interface TraceSpansProps {
  onSelect: (spanId: string) => void;
  selectedSpanId: string | undefined;
  trace: TraceDetail;
}

export const TraceSpans = ({ onSelect, selectedSpanId, trace }: TraceSpansProps) => {
  const { t } = useLingui();
  const { projects } = useOrganization();

  return (
    <Block.Root aria-label={t`Spans`}>
      <TraceServices trace={trace} />
      <TraceTree
        onSelect={onSelect}
        projects={projects}
        selectedSpanId={selectedSpanId}
        showDetails={true}
        trace={trace}
      />
    </Block.Root>
  );
};
