export interface JvmDialect {
  languages: readonly string[];
  libraryPrefixes: readonly string[];
  readName(name: string): JvmName;
  toSignature(callee: string): string;
}

export interface JvmName {
  method: string;
  owner: null | string;
}
