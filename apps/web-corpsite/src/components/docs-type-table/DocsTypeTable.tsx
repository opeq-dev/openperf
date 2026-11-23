import { TypeTable } from "fumadocs-ui/components/type-table";
import type { ComponentProps } from "react";

export const DocsTypeTable = ({ id: _id, ...props }: ComponentProps<typeof TypeTable>) => (
  <TypeTable {...props} />
);
