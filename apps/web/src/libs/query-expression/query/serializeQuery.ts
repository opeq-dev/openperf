interface SerializeQueryParams {
  keys: readonly string[];
  search: Record<string, unknown>;
}

export const serializeQuery = ({ keys, search }: SerializeQueryParams) =>
  Object.fromEntries(
    keys.flatMap((key): [string, string | string[]][] => {
      const value = search[key];

      if (typeof value === "string" && value.length > 0) {
        return [[key, value]];
      }

      if (Array.isArray(value)) {
        return [[key, value.filter((item) => typeof item === "string")]];
      }

      return [];
    }),
  );
