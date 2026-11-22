import { cn } from "../../libs/tailwind";
import { Empty, type EmptyProps } from "../empty";

const ghostRows = [
  { id: "a", title: "w-2/5", meta: "w-12" },
  { id: "b", title: "w-1/4", meta: "w-16" },
  { id: "c", title: "w-1/2", meta: "w-10" },
  { id: "d", title: "w-1/3", meta: "w-14" },
  { id: "e", title: "w-2/5", meta: "w-12" },
  { id: "f", title: "w-1/4", meta: "w-16" },
  { id: "g", title: "w-1/3", meta: "w-10" },
];

export const TableEmpty = ({ children, className, ...props }: EmptyProps) => (
  <tbody className="block" data-slot="table-empty">
    <tr className="block">
      <td className="relative block" colSpan={999}>
        <div
          aria-hidden={true}
          className={cn(
            "absolute inset-0 flex flex-col gap-px overflow-hidden mask-radial-from-transparent mask-radial-from-25% mask-radial-to-black mask-radial-to-90% opacity-60",
            "mask-radial-[60%_70%]",
          )}
          data-slot="table-empty-ghost"
        >
          {ghostRows.map((row) => (
            <div
              className={cn("flex shrink-0 items-center gap-3", "h-(--table-row-height)")}
              key={row.id}
            >
              <div className={cn("size-3.5 shrink-0 bg-control", "rounded-[4px]")} />
              <div className={cn("h-2.5 rounded-sm bg-control", row.title)} />
              <div className="flex-1" />
              <div className={cn("h-2.5 rounded-sm bg-control", row.meta)} />
              <div className="h-2.5 w-16 rounded-sm bg-control" />
            </div>
          ))}
        </div>
        <Empty.Root {...props} className={cn("relative", className)}>
          {children}
        </Empty.Root>
      </td>
    </tr>
  </tbody>
);
