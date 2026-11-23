import { Button, List } from "@openperf/deft";
import { IconDots, IconPlus } from "@tabler/icons-react";

import { Preview } from "@/features/deft/components";

export default function ListRecords() {
  return (
    <Preview block={true}>
      <List.Root>
        {Array.from({ length: 2 }, (_, index) => (
          <List.Item key={index}>
            <List.Icon variant="tile">
              <IconPlus />
            </List.Icon>
            <List.Header>
              <List.Label>Item {index + 1}</List.Label>
              <List.Description>Description</List.Description>
            </List.Header>
            <List.Actions>
              <Button.Root aria-label="Options" shape="square" size="sm" variant="ghost">
                <IconDots />
              </Button.Root>
            </List.Actions>
          </List.Item>
        ))}
      </List.Root>
    </Preview>
  );
}
