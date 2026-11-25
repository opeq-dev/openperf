import { createKeyValueReader } from "./create-key-value-reader";
import { readAnyValue } from "./read-any-value";

export const readKeyValue = createKeyValueReader(readAnyValue);
