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
  { color: "bg-red-500", label: "firing" },
  { color: "bg-emerald-500", label: "resolved" },
  { color: "bg-blue-500", label: "test" },
];

export const MessagePreview = ({ fields, footer, summary, title }: MessagePreviewProps) => (
  <figure className={cn("not-prose my-6 rounded-xl border bg-fd-card p-4", "md:p-5")}>
    <div className="rounded-md border border-l-4 border-l-red-500 bg-fd-background px-4 py-3 text-sm">
      <p className="font-semibold text-fd-primary">{title}</p>
      <p className="mt-0.5 text-fd-foreground/85">{summary}</p>
      <dl className={cn("mt-3 grid grid-cols-2 gap-x-6 gap-y-2", "sm:grid-cols-3")}>
        {fields.map((field) => (
          <div key={field.name}>
            <dt className="text-xs font-semibold text-fd-foreground">{field.name}</dt>
            <dd className={cn("text-fd-foreground/80", "text-[0.8125rem]")}>{field.value}</dd>
          </div>
        ))}
      </dl>
      <p className="mt-3 text-xs text-fd-muted-foreground">{footer}</p>
    </div>
    <figcaption
      className={cn(
        "mt-3 flex flex-wrap items-center gap-x-4 gap-y-1 text-fd-muted-foreground",
        "text-[0.8125rem]",
      )}
    >
      {LEGEND.map((item) => (
        <span className="inline-flex items-center gap-1.5" key={item.label}>
          <span className={cn("size-2 rounded-full", item.color)} />
          {item.label}
        </span>
      ))}
    </figcaption>
  </figure>
);
