import { Steps } from "@openperf/deft";

import { Preview } from "@/features/deft/components";

export default function StepsBasic() {
  return (
    <Preview block={true}>
      <Steps.Root>
        {["Create a project", "Install the SDK", "Deploy your app"].map((title) => (
          <Steps.Item key={title}>
            <Steps.Title>{title}</Steps.Title>
            <Steps.Content className="text-muted">Description</Steps.Content>
          </Steps.Item>
        ))}
      </Steps.Root>
    </Preview>
  );
}
