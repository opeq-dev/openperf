import type { Query } from "@tanstack/react-query";

export const getOperation = (query: Query) => {
  const head: unknown = query.queryKey[0];

  if (typeof head !== "object" || head === null) {
    return undefined;
  }

  const identifier: unknown = Object.getOwnPropertyDescriptor(head, "_id")?.value;
  return typeof identifier === "string" ? identifier : undefined;
};
