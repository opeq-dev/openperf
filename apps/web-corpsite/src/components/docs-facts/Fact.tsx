import { cn } from "cn";

interface FactProps {
  label: string;
  value: string;
}

export const Fact = ({ label, value }: FactProps) => (
  <div className="flex flex-col gap-0.5 px-4 py-3">
    <span className="text-lg font-semibold tracking-tight text-fd-foreground">{value}</span>
    <span className={cn("leading-snug text-fd-muted-foreground", "text-[0.8125rem]")}>{label}</span>
  </div>
);
