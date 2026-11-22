import { BlockActions } from "./BlockActions";
import { BlockHeader } from "./BlockHeader";
import { BlockMeta } from "./BlockMeta";
import { BlockRoot } from "./BlockRoot";
import { BlockTitle } from "./BlockTitle";

export const Block = {
  Root: BlockRoot,
  Header: BlockHeader,
  Title: BlockTitle,
  Meta: BlockMeta,
  Actions: BlockActions,
} as const;
