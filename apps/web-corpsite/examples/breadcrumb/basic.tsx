import { Breadcrumb } from "@openperf/deft";

import { Preview } from "@/features/deft/components";

export default function BreadcrumbBasic() {
  return (
    <Preview>
      <Breadcrumb.Root>
        <Breadcrumb.Item href="#">Item 1</Breadcrumb.Item>
        <Breadcrumb.Separator />
        <Breadcrumb.Current>Item 2</Breadcrumb.Current>
      </Breadcrumb.Root>
    </Preview>
  );
}
