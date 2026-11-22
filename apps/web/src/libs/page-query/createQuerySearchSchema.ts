import { z } from "zod";

import {
  type QueryFieldSchema,
  type QueryMultiField,
  type QueryTextField,
} from "@/libs/query-expression";

import { searchEnumArray } from "./searchEnumArray";
import { searchString } from "./searchString";
import { timeWindowSchema } from "./timeWindowSchema";

type QueryFieldParam<TField> = TField extends QueryTextField
  ? typeof searchString
  : TField extends QueryMultiField<string, infer TValue>
    ? ReturnType<typeof searchEnumArray<readonly TValue[]>>
    : never;

type QuerySearchShape<TFields extends readonly QueryFieldSchema[]> = {
  [TField in TFields[number] as TField["name"]]: QueryFieldParam<TField>;
};

function buildSearchShape<const TFields extends readonly QueryFieldSchema[]>(
  fields: TFields,
): QuerySearchShape<TFields>;
function buildSearchShape(fields: readonly QueryFieldSchema[]): Record<string, z.ZodType> {
  return Object.fromEntries(
    fields.map((field) => {
      if (field.kind === "text") {
        return [field.name, searchString];
      }

      return [
        field.name,
        field.options
          ? searchEnumArray(field.options.map((option) => option.value))
          : z
              .array(z.string())
              .transform((value) => {
                const items = value.filter((item) => item.length > 0);
                return items.length > 0 ? items : undefined;
              })
              .optional()
              .catch(undefined),
      ];
    }),
  );
}

export const createQuerySearchSchema = <const TFields extends readonly QueryFieldSchema[]>(
  fields: TFields,
) => timeWindowSchema.extend(buildSearchShape(fields));
