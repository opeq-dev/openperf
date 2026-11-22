import { setupI18n } from "@lingui/core";
import { describe, expect, it } from "vite-plus/test";

import { parseTransactionName } from "./parseTransactionName";

const i18n = setupI18n({ locale: "en", messages: { en: {} } });

describe("parseTransactionName", () => {
  it.each([
    {
      name: "GET /api/coupons",
      op: "http.server",
      expected: { label: "http.get", name: "/api/coupons" },
    },
    { name: "/api/coupons", op: "http.server", expected: { label: "http", name: "/api/coupons" } },
    { name: "POST /checkout", op: undefined, expected: { label: "http.post", name: "/checkout" } },
    {
      name: "_OTHER /webhooks",
      op: "http.server",
      expected: { label: "http._other", name: "/webhooks" },
    },
    { name: "/orders", op: "pageload", expected: { label: "page.load", name: "/orders" } },
    { name: "/cart", op: "navigation", expected: { label: "page.nav", name: "/cart" } },
    {
      name: "nightly-report",
      op: "function",
      expected: { label: "function", name: "nightly-report" },
    },
    { name: "", op: "pageload", expected: { label: "page.load", name: "(unnamed)" } },
  ])("should split $name with op $op", ({ name, op, expected }) => {
    expect(parseTransactionName({ i18n, name, op })).toEqual(expected);
  });
});
