import { List } from "@openperf/deft";

import { Preview } from "@/features/deft/components";

export default function ListLinks() {
  return (
    <Preview block={true}>
      <List.Root>
        {Array.from({ length: 2 }, (_, index) => (
          <List.Item key={index} render={<a href={`#item-${index + 1}`} />}>
            <List.Header>
              <List.Label>Item {index + 1}</List.Label>
            </List.Header>
            <List.Chevron />
          </List.Item>
        ))}
      </List.Root>
    </Preview>
  );
}
