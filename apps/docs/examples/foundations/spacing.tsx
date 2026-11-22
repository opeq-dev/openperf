const STEPS = [
  {
    name: "1",
    value: "4px",
    className: "h-4 rounded-xs bg-chart-bar w-1",
    usage: "Inside small controls, between toolbar buttons.",
  },
  {
    name: "2",
    value: "8px",
    className: "h-4 rounded-xs bg-chart-bar w-2",
    usage: "Between header controls; header to list toolbar.",
  },
  {
    name: "3",
    value: "12px",
    className: "h-4 rounded-xs bg-chart-bar w-3",
    usage: "Row padding and the gap between row cells.",
  },
  {
    name: "inset",
    value: "20px",
    className: "h-4 rounded-xs bg-chart-bar w-inset",
    usage: "Rows inset from the content edge; page top padding.",
  },
  {
    name: "gutter",
    value: "32px",
    className: "h-4 rounded-xs bg-chart-bar w-gutter",
    usage: "Content gutter: header, toolbar, sections. Inset + row padding = gutter.",
  },
];

export default function Spacing() {
  return (
    <div className="flex flex-col gap-3 bg-default font-sans text-body-md text-default">
      {STEPS.map((step) => (
        <div className="flex items-center gap-3" key={step.name}>
          <code className="w-24 shrink-0 font-medium">{step.name}</code>
          <span className="w-18 shrink-0 text-muted tabular-nums">{step.value}</span>
          <div className="w-12 shrink-0">
            <div className={step.className} />
          </div>
          <span className="text-muted">{step.usage}</span>
        </div>
      ))}
    </div>
  );
}
