import { expect, test } from "vite-plus/test";

import { sanitizeDbQuery } from "./sanitize-db-query";

const select =
  "SELECT o.id, o.total, o.status FROM orders o JOIN customers c ON c.id = o.customer_id WHERE c.email = 'buyer@shop.test' AND o.created_at > '2026-01-01' AND o.total > 49.99 AND o.status IN ('paid', 'shipped', 'delivered') ORDER BY o.created_at DESC LIMIT 50 OFFSET 100";

const insert = `INSERT INTO order_items (order_id, sku, quantity, price) VALUES ${Array.from(
  { length: 500 },
  (_, row) => `(${row}, 'SKU-${row}', ${(row % 5) + 1}, ${row}.99)`,
).join(", ")}`;

const command = JSON.stringify({
  find: "orders",
  filter: { customerId: "c-1024", status: { $in: ["paid", "shipped"] }, total: { $gt: 49.99 } },
  sort: { createdAt: -1 },
  limit: 50,
});

test("should sanitize database queries", async ({ bench }) => {
  let length = 0;

  await bench.compare(
    bench("sql select", () => {
      length += sanitizeDbQuery({ system: "postgresql", text: select }).length;
    }),
    bench("sql insert of 500 rows", () => {
      length += sanitizeDbQuery({ system: "postgresql", text: insert }).length;
    }),
    bench("mongodb command", () => {
      length += sanitizeDbQuery({ system: "mongodb", text: command }).length;
    }),
  );

  expect(length).toBeGreaterThan(0);
});
