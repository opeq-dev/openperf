import { Standalone } from "@openperf/deft";

import { Preview } from "@/features/deft/components";

export default function StandaloneError() {
  return (
    <Preview block={true}>
      <Standalone.Root className="min-h-0 pb-18!">
        <Standalone.Panel>
          <Standalone.Header>
            <Standalone.Logo />
          </Standalone.Header>
          <Standalone.Body>
            <Standalone.Heading code="404" description="Description" title="Title" />
          </Standalone.Body>
        </Standalone.Panel>
      </Standalone.Root>
    </Preview>
  );
}
