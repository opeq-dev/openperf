import { createJvmFormat } from "../jvm/create-jvm-format";
import { JAVA_LIBRARY_PREFIXES } from "./constants";
import { readJavaName } from "./read-java-name";
import { toJavaSignature } from "./to-java-signature";

export const javaFormat = createJvmFormat({
  languages: ["java"],
  libraryPrefixes: JAVA_LIBRARY_PREFIXES,
  readName: readJavaName,
  toSignature: toJavaSignature,
});
