import type { Predicate } from "./types";

export const joinPredicates = (predicates: readonly (null | Predicate)[]) => {
  const present = predicates.filter((predicate): predicate is Predicate => predicate !== null);

  return {
    sql: present
      .filter((predicate) => predicate.sql)
      .map((predicate) => `(${predicate.sql})`)
      .join(" AND "),
    parameters: Object.fromEntries(
      present.flatMap((predicate) => Object.entries(predicate.parameters)),
    ),
  };
};
