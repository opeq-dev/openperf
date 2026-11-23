import { Field, Switch } from "@openperf/deft";

import { Preview } from "@/features/deft/components";

export default function SwitchBasic() {
  return (
    <Preview stack={true}>
      <Field.Root>
        <Field.Label>
          <Switch.Root />
          Label
        </Field.Label>
      </Field.Root>
    </Preview>
  );
}
