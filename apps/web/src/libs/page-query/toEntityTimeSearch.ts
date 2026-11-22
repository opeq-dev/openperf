import type { EntityTimeSearch } from "./types";
import { windowParamSchema } from "./windowParamSchema";

export const toEntityTimeSearch = <TSearch extends EntityTimeSearch>(search: TSearch) =>
  windowParamSchema.safeParse(search.window).data ?? search;
