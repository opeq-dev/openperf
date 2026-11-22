import { Backdrop } from "@openperf/deft";

import { Preview } from "../../src/Preview";

export default function BackdropBasic() {
  return (
    <Preview block={true}>
      <div className="relative isolate h-64">
        <Backdrop.Root className="absolute h-full" />
      </div>
    </Preview>
  );
}
