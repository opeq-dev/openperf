import { List, Switch } from "@openperf/deft";

import { Preview } from "@/features/deft/components";

export default function ListBasic() {
  return (
    <Preview block={true}>
      <List.Root>
        {Array.from({ length: 2 }, (_, index) => (
          <List.Field description="Description" key={index} label={`Label ${index + 1}`}>
            <Switch.Root aria-label={`Label ${index + 1}`} />
          </List.Field>
        ))}
      </List.Root>
    </Preview>
  );
}
