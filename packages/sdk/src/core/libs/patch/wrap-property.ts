import { ORIGINAL } from "./constants";
import type { WrappableTarget } from "./types";

export interface WrapPropertyParams<
  Target extends WrappableTarget<Name>,
  Name extends keyof Target,
> {
  name: Name;
  target: Target;
  wrapper: (original: Target[Name]) => Target[Name];
}

export const wrapProperty = <Target extends WrappableTarget<Name>, Name extends keyof Target>({
  name,
  target,
  wrapper,
}: WrapPropertyParams<Target, Name>): void => {
  const original = target[name];
  Reflect.set(target, name, Object.assign(wrapper(original), { [ORIGINAL]: original }));
};
