import { Avatar } from "@openperf/deft";

import { Preview } from "../../src/Preview";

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
