import type { StackFormat } from "../types";
import { goFormat } from "./go/go-format";
import { javaFormat } from "./java/java-format";
import { javascriptFormat } from "./javascript/javascript-format";
import { phpFormat } from "./php/php-format";
import { pythonFormat } from "./python/python-format";
import { rubyFormat } from "./ruby/ruby-format";

export const stackFormats: readonly StackFormat[] = [
  pythonFormat,
  rubyFormat,
  goFormat,
  javaFormat,
  phpFormat,
  javascriptFormat,
];
