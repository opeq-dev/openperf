import { Field, OtpInput } from "@openperf/deft";

import { Preview } from "@/features/deft/components";

export default function OtpInputBasic() {
  return (
    <Preview stack={true}>
      <Field.Root>
        <Field.Label>Label</Field.Label>
        <OtpInput.Root />
      </Field.Root>
    </Preview>
  );
}
