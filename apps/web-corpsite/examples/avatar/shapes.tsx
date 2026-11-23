import { Avatar } from "@openperf/deft";

import { Preview } from "@/features/deft/components";

export default function AvatarShapes() {
  return (
    <Preview>
      <Avatar.Root>AB</Avatar.Root>
      <Avatar.Root shape="square">AB</Avatar.Root>
    </Preview>
  );
}
