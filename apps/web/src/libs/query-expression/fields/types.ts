import type { Label } from "../../i18n";

export type QueryField = QueryResolvedMultiField | QueryTextField;

export interface QueryFieldOption<TValue extends string = string> {
  label: Label;
  value: TValue;
}

export type QueryFieldSchema<TName extends string = string> =
  | QueryMultiField<TName>
  | QueryTextField<TName>;

export type QueryFieldSources = Partial<Record<string, QueryFieldSource>>;

export type QueryFieldValues = Record<string, string | string[] | undefined>;

export interface QueryMultiField<TName extends string = string, TValue extends string = string> {
  custom?: boolean;
  defaultValues?: readonly TValue[];
  emptyMessage?: Label;
  kind: "multi";
  label: Label;
  name: TName;
  options?: readonly QueryFieldOption<TValue>[];
  select?: boolean;
  unknownLabel?: Label;
}

export interface QueryTextField<TName extends string = string> {
  kind: "text";
  label: Label;
  name: TName;
  placeholder: Label;
}

interface QueryFieldSource {
  loading?: boolean;
  options: readonly QueryFieldOption[];
}

interface QueryResolvedMultiField extends QueryMultiField {
  loading: boolean;
  options: readonly QueryFieldOption[];
}
