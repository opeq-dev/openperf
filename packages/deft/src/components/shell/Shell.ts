import { ShellBar } from "./ShellBar";
import { ShellMain } from "./ShellMain";
import { ShellRoot } from "./ShellRoot";

export const Shell = {
  Bar: ShellBar,
  Main: ShellMain,
  Root: ShellRoot,
} as const;
