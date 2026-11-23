import { Field, OtpInput } from "@openperf/deft";

import { Preview } from "@/features/deft/components";

export default function OtpInputInvalid() {
  return (
    <Preview stack={true}>
      <Field.Root invalid={true}>
        <Field.Label>Label</Field.Label>
        <OtpInput.Root defaultValue="123456" />
        <Field.Error match={true}>Error message</Field.Error>
      </Field.Root>
    </Preview>
  );
}
