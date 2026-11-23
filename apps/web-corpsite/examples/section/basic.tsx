import { Button, List, Section, Switch } from "@openperf/deft";

import { Preview } from "@/features/deft/components";

export default function SectionBasic() {
  return (
    <Preview block={true}>
      <Section.Root>
        <Section.Header>
          <Section.Title>Title</Section.Title>
          <Section.Meta>12</Section.Meta>
          <Section.Actions>
            <Button.Root>Action</Button.Root>
          </Section.Actions>
        </Section.Header>
        <List.Root>
          <List.Field htmlFor="section-basic-switch" label="Label">
            <Switch.Root id="section-basic-switch" />
          </List.Field>
        </List.Root>
      </Section.Root>
    </Preview>
  );
}
