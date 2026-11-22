import type { StackFrame } from "../../types";
import { JVM_SOURCELESS_FILES } from "./constants";
import type { JvmDialect } from "./types";

export interface ReadJvmFrameParams {
  dialect: JvmDialect;
  location: string;
  name: string;
  raw: string;
}

export const readJvmFrame = ({ dialect, location, name, raw }: ReadJvmFrameParams): StackFrame => {
  const { method, owner } = dialect.readName(name);
  const callee = owner === null ? method : `${owner}.${method}`;
  const [fileName = "", line] = location.split(":");
  const hasSource = !JVM_SOURCELESS_FILES.has(fileName);
  const packageEnd = owner?.lastIndexOf(".") ?? -1;
  const directory =
    owner === null || packageEnd === -1
      ? ""
      : `${owner.slice(0, packageEnd).replaceAll(".", "/")}/`;

  return {
    raw,
    callee,
    file: hasSource ? `${directory}${fileName}` : "",
    line: line ? Number(line) : null,
    column: null,
    inApp: hasSource && !dialect.libraryPrefixes.some((prefix) => callee.startsWith(prefix)),
    signature: dialect.toSignature(callee),
  };
};
