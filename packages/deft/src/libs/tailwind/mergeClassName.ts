import { cn } from "./cn";

type ClassName<State> = ((state: State) => string | undefined) | string | undefined;

export const mergeClassName = <State>(
  defaultClassName: string,
  className: ClassName<State>,
): ClassName<State> =>
  typeof className === "function"
    ? (state) => cn(defaultClassName, className(state))
    : cn(defaultClassName, className);
