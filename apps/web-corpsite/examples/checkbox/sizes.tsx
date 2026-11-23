import { Checkbox, Field } from "@openperf/deft";

import { Preview } from "@/features/deft/components";

export default function CheckboxSizes() {
  return (
    <Preview>
      <Field.Root>
        <Field.Label>
          <Checkbox.Root />
          Medium
        </Field.Label>
      </Field.Root>
      <Field.Root>
        <Field.Label>
          <Checkbox.Root size="sm" />
          Small
        </Field.Label>
      </Field.Root>
    </Preview>
  );
}
