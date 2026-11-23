import { Checkbox, Field } from "@openperf/deft";

import { Preview } from "@/features/deft/components";

export default function CheckboxBasic() {
  return (
    <Preview>
      <Field.Root>
        <Field.Label>
          <Checkbox.Root />
          Unchecked
        </Field.Label>
      </Field.Root>
      <Field.Root>
        <Field.Label>
          <Checkbox.Root defaultChecked={true} />
          Checked
        </Field.Label>
      </Field.Root>
      <Field.Root disabled={true}>
        <Field.Label>
          <Checkbox.Root />
          Disabled
        </Field.Label>
      </Field.Root>
    </Preview>
  );
}
