import type { ORIGINAL } from "./constants";

export type Callable = (...args: never[]) => unknown;

export type WrappableTarget<Name extends PropertyKey> = Record<Name, Callable>;

export type Wrapped<Value extends Callable> = { [ORIGINAL]: Value } & Value;
