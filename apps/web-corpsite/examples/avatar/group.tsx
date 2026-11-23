import { Avatar } from "@openperf/deft";

import { Preview } from "@/features/deft/components";

export default function AvatarGroup() {
  return (
    <Preview>
      <Avatar.Group>
        <Avatar.Root>AB</Avatar.Root>
        <Avatar.Root>CD</Avatar.Root>
        <Avatar.Root>EF</Avatar.Root>
      </Avatar.Group>
    </Preview>
  );
}
