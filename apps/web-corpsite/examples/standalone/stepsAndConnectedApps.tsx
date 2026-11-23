import { Avatar, Standalone, StepProgress } from "@openperf/deft";

import { Preview } from "@/features/deft/components";

export default function StandaloneStepsAndConnectedApps() {
  return (
    <Preview block={true}>
      <Standalone.Root className="min-h-0 pb-18!">
        <Standalone.Panel>
          <Standalone.Header>
            <Avatar.Bridge
              from={
                <Avatar.Root shape="square" size="xl" tone="inverse">
                  A
                </Avatar.Root>
              }
              to={<Standalone.Logo />}
            />
          </Standalone.Header>
          <StepProgress.Root count={3} current={2} />
          <Standalone.Body>
            <Standalone.Heading description="Description" title="Title" />
          </Standalone.Body>
        </Standalone.Panel>
      </Standalone.Root>
    </Preview>
  );
}
