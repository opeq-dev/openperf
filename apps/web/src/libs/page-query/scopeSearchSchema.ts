import { SCOPE_FIELDS } from "./constants";
import { createQuerySearchSchema } from "./createQuerySearchSchema";

export const scopeSearchSchema = createQuerySearchSchema(SCOPE_FIELDS);
