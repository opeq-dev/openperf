import { toLocationSignature } from "../../libs/signature";
import {
  ANONYMOUS_CALLEE_PATTERN,
  BUILD_HASH_PATTERN,
  CALLEE_KEYWORD_PATTERN,
  URL_ORIGIN_PATTERN,
  URL_QUERY_PATTERN,
} from "./constants";

export const toJavaScriptSignature = (callee: null | string, file: string) => {
  const name = (callee ?? "").replace(CALLEE_KEYWORD_PATTERN, "").split(".").at(-1) ?? "";

  return toLocationSignature(
    ANONYMOUS_CALLEE_PATTERN.test(name) ? "" : name,
    file.replace(URL_ORIGIN_PATTERN, "").replace(URL_QUERY_PATTERN, ""),
  ).replaceAll(BUILD_HASH_PATTERN, ".<hash>");
};
