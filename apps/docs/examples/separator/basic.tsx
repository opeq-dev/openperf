import { Separator } from "@openperf/deft";

import { Preview } from "../../src/Preview";

export default function SeparatorBasic() {
  return (
    <Preview>
      <div className="flex w-72 flex-col gap-4">
        <Separator.Root />
        <Separator.Root>or</Separator.Root>
      </div>
    </Preview>
  );
}
