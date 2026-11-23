import { Textarea } from "@openperf/deft";

import { Preview } from "@/features/deft/components";

export default function TextareaBasic() {
  return (
    <Preview stack={true}>
      <Textarea.Root aria-label="Description" />
    </Preview>
  );
}
