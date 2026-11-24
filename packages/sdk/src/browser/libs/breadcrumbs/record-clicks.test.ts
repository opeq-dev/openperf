import { afterEach, describe, expect, it } from "bun:test";

import { createTestClient, registerDom } from "../testing";
import { recordClicks } from "./record-clicks";

registerDom();

describe("recordClicks", () => {
  afterEach(() => {
    document.body.replaceChildren();
  });

  it("should ignore a click when its target is not an element", async () => {
    const { client, readExport } = createTestClient();
    const button = document.createElement("button");
    const label = document.createTextNode("Pay");
    document.body.append(label, button);
    recordClicks(client);

    label.dispatchEvent(new MouseEvent("click", { bubbles: true }));
    button.dispatchEvent(new MouseEvent("click", { bubbles: true }));
    client.captureException(new Error("checkout failed"), { handled: true });
    const { logErrors } = await readExport();

    expect(logErrors[0]?.breadcrumbs.map((breadcrumb) => breadcrumb.category)).toEqual([
      "ui.click",
    ]);
  });
});
