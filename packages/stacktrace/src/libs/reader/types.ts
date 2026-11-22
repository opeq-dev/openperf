import type { StackException, StackSection } from "../../types";

export interface StackReading {
  exceptions: StackException[];
  sections: StackSection[];
}
