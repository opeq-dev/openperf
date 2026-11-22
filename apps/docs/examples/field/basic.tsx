import { Field, Input } from "@openperf/deft";

import { Preview } from "../../src/Preview";

export default function FieldBasic() {
  return (
    <Preview stack={true}>
      <Field.Root>
        <Field.Label>Label</Field.Label>
        <Input.Root />
        <Field.Description>Description</Field.Description>
      </Field.Root>
    </Preview>
  );
}
