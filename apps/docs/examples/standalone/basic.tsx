import { Standalone } from "@openperf/deft";

import { Preview } from "../../src/Preview";

export default function StandaloneBasic() {
  return (
    <Preview block={true}>
      <Standalone.Root className="min-h-0">
        <Standalone.Panel>
          <Standalone.Header>
            <Standalone.Logo />
          </Standalone.Header>
          <Standalone.Body>
            <Standalone.Heading description="Description" title="Title" />
          </Standalone.Body>
        </Standalone.Panel>
      </Standalone.Root>
    </Preview>
  );
}
