import { ORIGINAL } from "./constants";
import { isWrapped } from "./is-wrapped";
import type { WrappableTarget } from "./types";

export interface UnwrapPropertyParams<
  Target extends WrappableTarget<Name>,
  Name extends keyof Target,
> {
  name: Name;
  target: Target;
}

export const unwrapProperty = <Target extends WrappableTarget<Name>, Name extends keyof Target>({
  name,
  target,
}: UnwrapPropertyParams<Target, Name>): void => {
  const current = target[name];

  if (isWrapped(current)) {
    target[name] = current[ORIGINAL];
  }
};
