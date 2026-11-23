import { Code } from "@openperf/deft";

import { Preview } from "@/features/deft/components";

export default function CodeBasic() {
  return (
    <Preview block={true}>
      <Code.Root
        code={`const value = 12;\nconsole.log(value);`}
        highlightLine={13}
        language="typescript"
        startLine={12}
      />
    </Preview>
  );
}
