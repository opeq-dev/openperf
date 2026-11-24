import { describe, expect, it } from "bun:test";

import { registerDom } from "../testing";
import { describeElement } from "./describe-element";

registerDom();

describe("describeElement", () => {
  it("should describe the element and two ancestors by id or first two classes without text", () => {
    document.body.innerHTML = `
      <main id="app"><form class="checkout wide dark"><button class="btn primary large">Pay $40</button></form></main>
    `;

    const button = document.querySelector("button");

    expect(button && describeElement(button)).toBe(
      "main#app > form.checkout.wide > button.btn.primary",
    );
  });

  it("should describe a form by its id attribute when a field named id shadows form.id", () => {
    document.body.innerHTML = `
      <main id="app"><form class="checkout"><input name="id"><button>Pay</button></form></main>
    `;
    const form = document.querySelector("form");

    if (form) {
      Object.defineProperty(form, "id", { value: form.elements.namedItem("id") });
    }

    const button = document.querySelector("button");

    expect(button && describeElement(button)).toBe("main#app > form.checkout > button");
  });
});
