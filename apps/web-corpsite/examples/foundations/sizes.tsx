const SIZES = [
  {
    name: "control-xs",
    value: "22px",
    className: "rounded-sm bg-control-pressed h-control-xs",
    usage: "Inline dropdowns inside 14px body text.",
  },
  {
    name: "control-sm",
    value: "26px",
    className: "rounded-sm bg-control-pressed h-control-sm",
    usage: "Toolbar and action bar buttons, menu items.",
  },
  {
    name: "control-md",
    value: "28px",
    className: "rounded-sm bg-control-pressed h-control-md",
    usage: "Default: buttons, select and combobox triggers, sidebar items.",
  },
  {
    name: "control-lg",
    value: "30px",
    className: "rounded-sm bg-control-pressed h-control-lg",
    usage: "Default for inputs. Header buttons.",
  },
  {
    name: "chip",
    value: "24px",
    className: "rounded-sm bg-control-pressed h-chip",
    usage: "Filter chips.",
  },
  {
    name: "row",
    value: "32px",
    className: "rounded-sm bg-control-pressed h-row",
    usage: "Table rows. 1px apart, no dividers.",
  },
  {
    name: "row-compact",
    value: "28px",
    className: "rounded-sm bg-control-pressed h-row-compact",
    usage: "Compact tables, meter legends, waterfall trees.",
  },
  {
    name: "row-dense",
    value: "26px",
    className: "rounded-sm bg-control-pressed h-row-dense",
    usage: "Dense tables and waterfall rows.",
  },
];

export default function Sizes() {
  return (
    <div className="flex flex-col gap-3 bg-default font-sans text-body-md text-default">
      {SIZES.map((size) => (
        <div className="flex items-center gap-3" key={size.name}>
          <code className="w-24 shrink-0 font-medium">{size.name}</code>
          <span className="w-18 shrink-0 text-muted tabular-nums">{size.value}</span>
          <div className="w-30 shrink-0">
            <div className={size.className} />
          </div>
          <span className="text-muted">{size.usage}</span>
        </div>
      ))}
    </div>
  );
}
