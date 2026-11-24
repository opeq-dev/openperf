import { afterEach, describe, expect, it } from "bun:test";

import { HistoryObserver } from "../history";
import { createTestClient, registerDom } from "../testing";
import { recordNavigations } from "./record-navigations";

registerDom();

let history: HistoryObserver | undefined;

describe("recordNavigations", () => {
  afterEach(() => {
    history?.disconnect();
    globalThis.history.replaceState(null, "", "/");
  });

  it("should record a breadcrumb only when the pathname changes", async () => {
    const { client, readExport } = createTestClient();
    history = new HistoryObserver();
    recordNavigations({ client, history });

    globalThis.history.pushState(null, "", "/orders?page=2");
    globalThis.history.replaceState(null, "", "/orders?page=3");
    globalThis.history.pushState(null, "", "/orders#summary");
    globalThis.history.pushState(null, "", "/settings");
    client.captureException(new Error("settings failed"), { handled: true });
    const { logErrors } = await readExport();

    expect(logErrors[0]?.breadcrumbs.map((breadcrumb) => breadcrumb.data)).toEqual([
      { from: "/", to: "/orders" },
      { from: "/orders", to: "/settings" },
    ]);
  });

  it("should record a breadcrumb when a hash router changes the route", async () => {
    const { client, readExport } = createTestClient();
    history = new HistoryObserver();
    recordNavigations({ client, history });

    globalThis.history.pushState(null, "", "/#/cart");
    globalThis.history.pushState(null, "", "/#/cart#totals");
    globalThis.history.pushState(null, "", "/#!/checkout");
    client.captureException(new Error("checkout failed"), { handled: true });
    const { logErrors } = await readExport();

    expect(logErrors[0]?.breadcrumbs.map((breadcrumb) => breadcrumb.data)).toEqual([
      { from: "/", to: "/#/cart" },
      { from: "/#/cart", to: "/#!/checkout" },
    ]);
  });
});
