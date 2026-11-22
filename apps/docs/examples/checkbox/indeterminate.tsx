import { Checkbox, Field } from "@openperf/deft";

import { Preview } from "../../src/Preview";

export default function CheckboxIndeterminate() {
  return (
    <Preview>
      <Field.Root>
        <Field.Label>
          <Checkbox.Root indeterminate={true} />
          Indeterminate
        </Field.Label>
      </Field.Root>
    </Preview>
  );
}
