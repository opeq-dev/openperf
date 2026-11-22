import { EmptyActions } from "./EmptyActions";
import { EmptyDescription } from "./EmptyDescription";
import { Empty as EmptyRoot } from "./EmptyRoot";
import { EmptyTitle } from "./EmptyTitle";

export const Empty = {
  Actions: EmptyActions,
  Description: EmptyDescription,
  Root: EmptyRoot,
  Title: EmptyTitle,
} as const;
