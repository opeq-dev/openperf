import { createJvmFormat } from "../jvm/create-jvm-format";
import { PHP_CLOSURE_PATTERN, PHP_LIBRARY_PREFIXES, PHP_UNNAMED_CLOSURE } from "./constants";
import { readPhpName } from "./read-php-name";

export const phpFormat = createJvmFormat({
  languages: ["php"],
  libraryPrefixes: PHP_LIBRARY_PREFIXES,
  readName: readPhpName,
  toSignature: (callee) => callee.replace(PHP_CLOSURE_PATTERN, PHP_UNNAMED_CLOSURE),
});
