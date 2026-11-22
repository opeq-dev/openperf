import { cn } from "../../libs/tailwind";

export const tableGridClassName = cn(
  "relative -mx-3 grid items-center gap-3 px-3",
  "grid-cols-(--table-columns)",
  "@max-table-compact:grid-cols-(--table-columns-compact)",
);

export const tableStackedRowClassName = cn(
  "@max-table-stacked:flex",
  "@max-table-stacked:flex-wrap",
  "@max-table-stacked:gap-x-2",
  "@max-table-stacked:gap-y-0.5",
  "@max-table-stacked:py-1.5",
  "@max-table-stacked:after:order-3",
  "@max-table-stacked:after:basis-full",
  "@max-table-stacked:after:content-['']",
  "@max-table-stacked:has-[>[data-table-area=lead]]:pl-9",
);

export const tableAreaClassNames = {
  lead: cn("@max-table-stacked:order-0", "@max-table-stacked:-ml-6", "@max-table-stacked:w-4"),
  title: cn("@max-table-stacked:order-1", "@max-table-stacked:flex-1"),
  aside: cn("@max-table-stacked:order-2", "@max-table-stacked:shrink-0"),
  meta: cn(
    "@max-table-stacked:order-4",
    "@max-table-stacked:text-body-sm",
    "@max-table-stacked:text-muted",
  ),
} as const;

export const tableFocusAttribute = "data-table-focus";

export const tableFocusSelector = "[data-table-focus]";

export const tableCheckboxSelector = "[aria-checked]";

export const tableRowSteps = { ArrowDown: 1, ArrowUp: -1 } as const;
