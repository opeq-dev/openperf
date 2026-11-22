import { diff, unique } from "radashi";

import type { ClickhouseConnection } from "../../clickhouse-connection";
import { TableShapeError } from "./table-shape-error";

export class TableShape {
  private readonly columns = new Map<string, string[]>();

  private async probeColumns(table: string): Promise<string[]> {
    const live = await this.connection.columnNames(table);
    this.columns.set(table, live);
    return live;
  }

  constructor(private readonly connection: Pick<ClickhouseConnection, "columnNames">) {}

  async columnsFor(table: string, rows: readonly Record<string, unknown>[]): Promise<string[]> {
    const sent = unique(rows.flatMap((row) => Object.keys(row)));
    const cached = this.columns.get(table);

    const live =
      cached && diff(sent, cached).length === 0 ? cached : await this.probeColumns(table);

    const unknown = diff(sent, live);

    if (unknown.length > 0) {
      throw new TableShapeError({ table, unknown });
    }

    return live;
  }
}
