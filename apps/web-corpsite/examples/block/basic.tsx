import { Block, Button } from "@openperf/deft";

import { Preview } from "@/features/deft/components";

export default function BlockBasic() {
  return (
    <Preview block={true}>
      <Block.Root>
        <Block.Header>
          <Block.Title>Title</Block.Title>
          <Block.Meta>12</Block.Meta>
          <Block.Actions>
            <Button.Root size="xs" variant="ghost">
              Action
            </Button.Root>
          </Block.Actions>
        </Block.Header>
        Content
      </Block.Root>
    </Preview>
  );
}
