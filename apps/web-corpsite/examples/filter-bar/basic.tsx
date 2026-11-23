import { FilterBar, Input } from "@openperf/deft";

import { Preview } from "@/features/deft/components";

export default function FilterBarBasic() {
  return (
    <Preview block={true}>
      <FilterBar.Root>
        <FilterBar.Controls>
          <Input.Root aria-label="Search" placeholder="Search" type="search" />
        </FilterBar.Controls>
      </FilterBar.Root>
    </Preview>
  );
}
