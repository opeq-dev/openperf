import { KeyValue } from "@openperf/deft";

import { Preview } from "@/features/deft/components";

export default function KeyValueBasic() {
  return (
    <Preview block={true}>
      <KeyValue.Root>
        {Array.from({ length: 3 }, (_, index) => (
          <KeyValue.Item key={index} label={`Key ${index + 1}`}>
            Value {index + 1}
          </KeyValue.Item>
        ))}
      </KeyValue.Root>
    </Preview>
  );
}
