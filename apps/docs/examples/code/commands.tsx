import { Code } from "@openperf/deft";

import { Preview } from "../../src/Preview";

export default function CodeCommands() {
  return (
    <Preview block={true}>
      <Code.Root code={`mkdir example\ncd example`} language="bash" lineNumbers={false} />
    </Preview>
  );
}
