import { Input } from "@openperf/deft";
import { IconSearch } from "@tabler/icons-react";

import { Preview } from "@/features/deft/components";

export default function InputSearch() {
  return (
    <Preview stack={true}>
      <Input.Root aria-label="Search" icon={IconSearch} placeholder="Search" type="search" />
    </Preview>
  );
}
