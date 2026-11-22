interface CodePathMapping {
  sourceRoot: string;
  stackRoot: string;
}

interface ResolveCodePathParams<T extends CodePathMapping> {
  file: string;
  mappings: readonly T[];
}

export const resolveCodePath = <T extends CodePathMapping>(params: ResolveCodePathParams<T>) => {
  const mapping = params.mappings
    .filter((candidate) => params.file.startsWith(candidate.stackRoot))
    .toSorted((left, right) => right.stackRoot.length - left.stackRoot.length)[0];

  if (!mapping) {
    return null;
  }

  const path = [
    ...mapping.sourceRoot.split("/"),
    ...params.file.slice(mapping.stackRoot.length).split("/"),
  ]
    .filter((segment) => segment !== "" && segment !== ".")
    .join("/");

  return path ? { mapping, path } : null;
};
