import { Avatar } from "@openperf/deft";

import { Preview } from "../../src/Preview";

export default function AvatarSizes() {
  return (
    <Preview>
      <Avatar.Root size="xs">AB</Avatar.Root>
      <Avatar.Root size="sm">AB</Avatar.Root>
      <Avatar.Root size="md">AB</Avatar.Root>
      <Avatar.Root>AB</Avatar.Root>
      <Avatar.Root size="xl">AB</Avatar.Root>
    </Preview>
  );
}
