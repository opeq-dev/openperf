import { expect, test } from "vite-plus/test";

import { buildTestSpanRow } from "../../../../testing";
import { TableShape } from "./table-shape";

const ROWS = 2560;

const rows = Array.from({ length: ROWS }, (_, row) =>
  buildTestSpanRow({
    span_id: row.toString(16).padStart(16, "0"),
    segment_transaction: "GET /orders/:id",
    segment_op: "http.server",
  }),
);

const live = Object.keys(buildTestSpanRow({ segment_transaction: "", segment_op: "" }));
const shape = new TableShape({ columnNames: () => Promise.resolve(live) });
await shape.columnsFor("spans", rows);

test("should resolve the columns of a batch of 2,560 span rows", async ({ bench }) => {
  let columns = 0;

  await bench("cached table shape", async () => {
    columns += (await shape.columnsFor("spans", rows)).length;
  }).run();

  expect(columns % live.length).toBe(0);
  expect(columns).toBeGreaterThan(0);
});
