import { StepProgress } from "@openperf/deft";

import { Preview } from "@/features/deft/components";

export default function StepProgressBasic() {
  return (
    <Preview stack={true}>
      <StepProgress.Root count={3} current={2} />
    </Preview>
  );
}
