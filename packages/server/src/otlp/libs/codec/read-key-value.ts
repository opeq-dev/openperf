import type { IKeyValue } from "../../wire";
import { readAnyValue } from "./read-any-value";
import { readMessage } from "./read-message";

export const readKeyValue = readMessage<IKeyValue>(
  {
    1: ["key", (reader) => reader.string()],
    2: ["value", readAnyValue],
  },
  () => ({ key: "", value: {} }),
);
