interface BuildOrderByParams {
  column: string;
  order: "asc" | "desc";
}

export const buildOrderBy = ({ column, order }: BuildOrderByParams) =>
  `${column} ${order === "asc" ? "ASC" : "DESC"}`;
