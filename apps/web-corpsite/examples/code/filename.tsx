import { Code } from "@openperf/deft";

import { Preview } from "@/features/deft/components";

export default function CodeFilename() {
  return (
    <Preview block={true}>
      <Code.Root
        code={`const value = 12;\nconsole.log(value);`}
        filename="example.ts"
        language="typescript"
        lineNumbers={false}
      />
    </Preview>
  );
}
