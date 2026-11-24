import type { Reader } from "protobufjs";

export type FieldTable<T> = Record<
  number,
  | ReadField<T>
  | readonly [key: keyof T, read: ReadField, budget: keyof OtlpLimits]
  | readonly [key: keyof T, read: ReadField<T[keyof T]>]
>;

export interface OtlpBudget {
  take(kind: keyof OtlpLimits, count?: number): void;
}

export interface OtlpLimits {
  attributes: number;
  records: number;
}

export type ReadField<T = unknown> = (reader: Reader, budget: OtlpBudget) => T;

export interface SignalLayout {
  itemKey: string;
  resourceKey: string;
  scopeKey: string;
}
