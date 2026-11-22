import type { ReactNode } from "react";

interface NameCellProps {
  children?: ReactNode;
  name: string;
  op: string;
}

export const NameCell = ({ children, name, op }: NameCellProps) => (
  <>
    <span className="truncate" title={name}>
      {name}
    </span>
    <span className="shrink-0 font-normal text-subtle">{op}</span>
    {children}
  </>
);
