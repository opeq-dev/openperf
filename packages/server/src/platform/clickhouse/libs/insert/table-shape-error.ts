export class TableShapeError extends Error {
  constructor({ table, unknown }: { table: string; unknown: readonly string[] }) {
    super(`Rows for ${table} carry columns the table does not have: ${unknown.join(", ")}`);

    this.name = "TableShapeError";
  }
}
