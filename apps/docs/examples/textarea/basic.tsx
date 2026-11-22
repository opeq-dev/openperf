import { Textarea } from "@openperf/deft";

import { Preview } from "../../src/Preview";

export default function TextareaBasic() {
  return (
    <Preview stack={true}>
      <Textarea.Root aria-label="Description" />
    </Preview>
  );
}
