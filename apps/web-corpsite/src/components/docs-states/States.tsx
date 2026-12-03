import type { ReactNode } from "react";

interface StatesProps {
  children: ReactNode;
}

export const States = ({ children }: StatesProps) => (
  <div className="my-6 flex flex-col border-l-2 border-fd-border pl-4">{children}</div>
);
