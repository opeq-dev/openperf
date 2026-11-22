import { IconAlertTriangle, IconBug, IconRoute, IconSearch } from "@tabler/icons-react";

const SIZES = [
  { name: "10px", className: "size-2.5", usage: "Checkmarks in checkboxes and checkable items" },
  { name: "12px", className: "size-3", usage: "Chips, tags, sort arrows, filter bar" },
  { name: "14px", className: "size-3.5", usage: "xs buttons, inputs, menu items" },
  { name: "16px", className: "size-4", usage: "Buttons, rows, list and sidebar items, toasts" },
];

export default function IconSizes() {
  return (
    <div className="flex w-full flex-col gap-4 bg-default font-sans text-body-md text-default">
      {SIZES.map((size) => (
        <div className="flex items-center gap-3" key={size.name}>
          <code className="w-16 shrink-0 font-medium">{size.name}</code>
          <div className="flex w-48 shrink-0 items-center gap-3 text-icon">
            {[IconSearch, IconBug, IconRoute, IconAlertTriangle].map((Icon) => (
              <Icon aria-hidden={true} className={size.className} key={Icon.displayName} />
            ))}
          </div>
          <span className="text-muted">{size.usage}</span>
        </div>
      ))}
    </div>
  );
}
