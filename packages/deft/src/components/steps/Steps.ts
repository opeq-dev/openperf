import { StepsContent } from "./StepsContent";
import { StepsItem } from "./StepsItem";
import { StepsRoot } from "./StepsRoot";
import { StepsTitle } from "./StepsTitle";

export const Steps = {
  Root: StepsRoot,
  Item: StepsItem,
  Title: StepsTitle,
  Content: StepsContent,
} as const;
