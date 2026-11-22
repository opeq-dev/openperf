import { Avatar } from "@openperf/deft";

import { Preview } from "../../src/Preview";

export default function AvatarShapes() {
  return (
    <Preview>
      <Avatar.Root>AB</Avatar.Root>
      <Avatar.Root shape="square">AB</Avatar.Root>
    </Preview>
  );
}
