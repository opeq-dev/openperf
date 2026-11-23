import { Field, Input } from "@openperf/deft";
import { useState } from "react";

import { Preview } from "@/features/deft/components";

export default function FieldValidation() {
  const [invalid, setInvalid] = useState(true);

  return (
    <Preview stack={true}>
      <Field.Root invalid={invalid}>
        <Field.Label>Label</Field.Label>
        <Input.Root
          defaultValue="120"
          max={100}
          min={0}
          onChange={(event) => {
            setInvalid(!event.currentTarget.validity.valid);
          }}
          type="number"
        />
        {!invalid && <Field.Description>Description</Field.Description>}
        <Field.Error match={invalid}>Enter a value from 0 to 100.</Field.Error>
      </Field.Root>
    </Preview>
  );
}
