import { TableBody } from "./TableBody";
import { TableCell } from "./TableCell";
import { TableEmpty } from "./TableEmpty";
import { TableExpandableRow } from "./TableExpandableRow";
import { TableGroup } from "./TableGroup";
import { TableHeader } from "./TableHeader";
import { TableHeaderCell } from "./TableHeaderCell";
import { TableLoading } from "./TableLoading";
import { TableRoot } from "./TableRoot";
import { TableRow } from "./TableRow";
import { TableRowLink } from "./TableRowLink";
import { TableSelectCell } from "./TableSelectCell";

export const Table = {
  Body: TableBody,
  Cell: TableCell,
  Empty: TableEmpty,
  ExpandableRow: TableExpandableRow,
  Group: TableGroup,
  Header: TableHeader,
  HeaderCell: TableHeaderCell,
  Loading: TableLoading,
  Root: TableRoot,
  Row: TableRow,
  RowLink: TableRowLink,
  SelectCell: TableSelectCell,
} as const;
