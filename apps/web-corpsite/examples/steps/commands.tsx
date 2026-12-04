import { Code, Panel, Steps } from "@openperf/deft";

import { Preview } from "@/features/deft/components";

export default function StepsCommands() {
  return (
    <Preview block={true}>
      <Panel.Root>
        <Steps.Root>
          <Steps.Item>
            <Steps.Title>Create a directory</Steps.Title>
            <Steps.Content>
              <Code.Root
                code={`mkdir example\ncd example`}

                language="bash"
                lineNumbers={false}
              />
            </Steps.Content>
          </Steps.Item>
          <Steps.Item>
            <Steps.Title>Install the dependencies</Steps.Title>
            <Steps.Content>
              <Code.Root code="npm install" language="bash" lineNumbers={false} />
            </Steps.Content>
          </Steps.Item>
        </Steps.Root>
      </Panel.Root>
    </Preview>
  );
}
