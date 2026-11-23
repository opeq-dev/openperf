import { Avatar, hues } from "@openperf/deft";
import { IconServer } from "@tabler/icons-react";

import { Preview } from "@/features/deft/components";

export default function AvatarTones() {
  return (
    <Preview>
      <Avatar.Root>AB</Avatar.Root>
      <Avatar.Root tone="accent">AB</Avatar.Root>
      <Avatar.Root tone="inverse">AB</Avatar.Root>
      <Avatar.Root tone="raised">AB</Avatar.Root>
      {hues.map((hue) => (
        <Avatar.Root key={hue} shape="square" tone={hue}>
          <IconServer />
        </Avatar.Root>
      ))}
    </Preview>
  );
}
