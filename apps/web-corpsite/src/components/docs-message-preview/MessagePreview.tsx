import { cn } from "cn";

interface MessagePreviewField {
  name: string;
  value: string;
}

interface MessagePreviewProps {
  fields: MessagePreviewField[];
  footer: string;
  summary: string;
  title: string;
}

const LEGEND = [
  { color: "bg-fd-danger", label: "firing" },
  { color: "bg-fd-success", label: "resolved" },
  { color: "bg-fd-primary", label: "test" },
];

export const MessagePreview = ({ fields, footer, summary, title }: MessagePreviewProps) => (
  <figure className="not-prose my-6 flex flex-col gap-3 rounded-xl bg-fd-card p-3">
    <div
      className={cn(
        "relative rounded-lg bg-fd-background py-2.5 pr-4 pl-5 text-sm shadow-sm ring-1 ring-fd-border",
        "before:absolute",
        "before:inset-y-2.5",
        "before:left-2",
        "before:w-0.75",
        "before:rounded-full",
        "before:bg-fd-danger",
      )}
    >
      <p className="font-semibold text-fd-primary">{title}</p>
      <p className="text-fd-foreground/85">{summary}</p>
      <dl className="mt-2 flex flex-wrap gap-x-6 gap-y-1">
        {fields.map((field) => (
          <div key={field.name}>
            <dt className="text-xs text-fd-muted-foreground">{field.name}</dt>
            <dd className={cn("text-fd-foreground", "text-[0.8125rem]")}>{field.value}</dd>
          </div>
        ))}
      </dl>
      <p className="mt-2 text-xs text-fd-muted-foreground">{footer}</p>
    </div>
    <figcaption className={cn("flex flex-wrap gap-x-4 gap-y-1 px-1", "text-[0.8125rem]")}>
      {LEGEND.map((item) => (
        <span
          className="inline-flex items-center gap-1.5 font-medium text-fd-foreground/80"
          key={item.label}
        >
          <span aria-hidden={true} className={cn("size-1.5 rounded-full", item.color)} />
          {item.label}
        </span>
      ))}
    </figcaption>
  </figure>
);
