import { cn } from "../../libs/tailwind";
import { Skeleton } from "../skeleton";
import { tableRowStyles } from "./tableRowStyles";

export interface TableLoadingProps {
  rows?: number;
}

export const TableLoading = ({ rows = 8 }: TableLoadingProps) => (
  <tbody aria-busy={true} className="flex flex-col gap-px" data-slot="table-loading">
    {Array.from({ length: rows }, (_, index) => (
      <tr className={tableRowStyles()} key={index}>
        <td className={cn("col-span-full", "@max-table-stacked:flex-1")}>
          <Skeleton.Root className="h-3" style={{ width: `${88 - ((index * 17) % 40)}%` }} />
        </td>
      </tr>
    ))}
  </tbody>
);
