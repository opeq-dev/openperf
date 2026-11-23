import { ScrollArea } from "@openperf/deft";

import { Preview } from "@/features/deft/components";

const services = [
  "Accounts API",
  "Analytics Service",
  "Billing Worker",
  "Catalog API",
  "Checkout API",
  "Gateway",
  "Inventory API",
  "Invoicing Service",
  "Loyalty Worker",
  "Media API",
  "Messaging Service",
  "Notifications",
  "Orders API",
  "Payments",
];

export default function ScrollAreaBasic() {
  return (
    <Preview>
      <ScrollArea.Root className="max-h-48 w-64">
        <ul className="flex flex-col">
          {services.map((service) => (
            <li className="flex h-8 items-center px-2 text-body-md text-secondary" key={service}>
              {service}
            </li>
          ))}
        </ul>
      </ScrollArea.Root>
    </Preview>
  );
}
