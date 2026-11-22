import type { z } from "zod";

interface ExtendableQuery<TShape extends z.ZodRawShape> {
  keys: readonly string[];
  schema: z.ZodObject<TShape>;
}

export const withSearchParams = <
  TShape extends z.ZodRawShape,
  TQuery extends ExtendableQuery<TShape>,
  TExtra extends z.ZodRawShape,
>(
  query: ExtendableQuery<TShape> & TQuery,
  shape: TExtra,
) => ({
  ...query,
  schema: query.schema.extend(shape),
  keys: [...query.keys, ...Object.keys(shape)],
});
