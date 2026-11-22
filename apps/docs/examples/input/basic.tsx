import { Input } from "@openperf/deft";

import { Preview } from "../../src/Preview";

export default function InputBasic() {
  return (
    <Preview stack={true}>
      <Input.Root aria-label="Label" placeholder="Placeholder" />
    </Preview>
  );
}
