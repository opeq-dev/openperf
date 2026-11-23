import { Avatar } from "@openperf/deft";

import { Preview } from "@/features/deft/components";

export default function AvatarBridge() {
  return (
    <Preview>
      <Avatar.Bridge
        from={<Avatar.Root shape="square">AB</Avatar.Root>}
        to={<Avatar.Root shape="square">CD</Avatar.Root>}
      />
    </Preview>
  );
}
