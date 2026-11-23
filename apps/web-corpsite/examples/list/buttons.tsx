import { Badge, List } from "@openperf/deft";

import { Preview } from "@/features/deft/components";

export default function ListButtons() {
  return (
    <Preview block={true}>
      <List.Root>
        <List.Item render={<button type="button" />}>
          <List.Header>
            <List.Label>Option 1</List.Label>
          </List.Header>
          <List.Chevron />
        </List.Item>
        <List.Item render={<button disabled={true} type="button" />}>
          <List.Header>
            <List.Label>Option 2</List.Label>
            <List.Description>Description</List.Description>
          </List.Header>
          <Badge.Root>Disabled</Badge.Root>
        </List.Item>
      </List.Root>
    </Preview>
  );
}
