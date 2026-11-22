import { Dot } from "@openperf/deft";

import type { ReleaseStatus as Status } from "@/libs/api";
import { releaseStatusLabels } from "@/libs/vocabulary";

import { releaseStatusTones } from "../constants";

interface ReleaseStatusProps {
  status: Status;
}

export const ReleaseStatus = ({ status }: ReleaseStatusProps) => (
  <Dot.Root tone={releaseStatusTones[status]}>{releaseStatusLabels[status]}</Dot.Root>
);
