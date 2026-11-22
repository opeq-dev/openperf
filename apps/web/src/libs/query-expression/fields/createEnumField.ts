import type { Label } from "../../i18n";
import type { QueryMultiField } from "./types";

interface CreateEnumFieldParams<TName extends string, TValue extends string> {
  defaultValues?: readonly TValue[];
  label: Label;
  labels: Record<TValue, Label>;
  name: TName;
  options: readonly TValue[];
}

export const createEnumField = <const TName extends string, const TValue extends string>({
  name,
  label,
  options,
  labels,
  defaultValues,
}: CreateEnumFieldParams<TName, TValue>): QueryMultiField<TName, TValue> => ({
  kind: "multi",
  name,
  label,
  options: options.map((value) => ({ value, label: labels[value] })),
  ...(defaultValues ? { defaultValues } : {}),
});
