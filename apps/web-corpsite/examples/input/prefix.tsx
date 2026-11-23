import { Input } from "@openperf/deft";

import { Preview } from "@/features/deft/components";

export default function InputPrefix() {
  return (
    <Preview stack={true}>
      <Input.Root aria-label="Label" defaultValue="path" prefix="example.com/" />
    </Preview>
  );
}
