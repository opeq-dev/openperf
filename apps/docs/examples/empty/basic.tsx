import { Empty } from "@openperf/deft";

import { Preview } from "../../src/Preview";

export default function EmptyBasic() {
  return (
    <Preview>
      <Empty.Root>
        <Empty.Title>Title</Empty.Title>
        <Empty.Description>Description</Empty.Description>
      </Empty.Root>
    </Preview>
  );
}
