import type { NameIndex } from "./types";

export interface IsNameMappedInParams {
  index: NameIndex;
  name: string;
  source: string;
}

export const isNameMappedIn = ({ index, name, source }: IsNameMappedInParams) => {
  const nameId = index.names.get(name);
  const sourceId = index.sources.get(source);

  return (
    nameId !== undefined &&
    sourceId !== undefined &&
    index.pairs.has(nameId * index.sources.size + sourceId)
  );
};
