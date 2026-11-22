import type { Reader } from "protobufjs";

export type FieldTable<T> = Record<
  number,
  | ReadField<T>
  | readonly [key: keyof T, read: ReadField, repeated: true]
  | readonly [key: keyof T, read: ReadField<T[keyof T]>]
>;

export type ReadField<T = unknown> = (reader: Reader) => T;

export type ReadMessage<T> = (reader: Reader, length?: number) => T;

export interface SignalLayout {
  itemKey: string;
  resourceKey: string;
  scopeKey: string;
}
