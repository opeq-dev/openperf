import { describe, expect, it } from "bun:test";

import { setupI18n } from "@lingui/core";

import type { ErrorTriageTarget } from "../types";
import { getErrorActions } from "./getErrorActions";

const i18n = setupI18n({ locale: "en", messages: { en: {} } });

const target = (status: ErrorTriageTarget["status"]): ErrorTriageTarget => ({
  id: status,
  message: "Something failed",
  status,
  type: "TypeError",
});

const namedTarget = (type: string, message: string): ErrorTriageTarget => ({
  ...target("unresolved"),
  id: type,
  message,
  type,
});

describe("getErrorActions", () => {
  it.each([
    { statuses: ["unresolved", "unresolved"], expected: ["resolved", "archived", "ignored"] },
    { statuses: ["resolved"], expected: ["unresolved", "archived", "ignored"] },
    { statuses: ["archived"], expected: ["unresolved", "ignored"] },
    { statuses: ["ignored"], expected: ["unresolved", "archived"] },
    {
      statuses: ["unresolved", "resolved"],
      expected: ["resolved", "unresolved", "archived", "ignored"],
    },
    { statuses: ["resolved", "archived"], expected: ["unresolved", "archived", "ignored"] },
    { statuses: ["regressed"], expected: ["resolved", "archived", "ignored"] },
    { statuses: [], expected: ["resolved", "unresolved", "archived", "ignored"] },
  ] as const)("should offer $expected for targets that are $statuses", ({ statuses, expected }) => {
    expect(
      getErrorActions(
        statuses.map((status) => target(status)),
        i18n,
      ).map((action) => action.id),
    ).toEqual([...expected]);
  });

  it("should mention how many errors are selected when confirming several", () => {
    expect(
      getErrorActions([target("unresolved"), target("unresolved")], i18n)
        .find((action) => action.id === "archived")
        ?.confirm?.description.startsWith("2 errors selected. "),
    ).toBe(true);
  });

  it("should list every selected group when confirming several", () => {
    expect(
      getErrorActions(
        [namedTarget("TypeError", "cannot read x"), namedTarget("RangeError", "out of bounds")],
        i18n,
      )
        .find((action) => action.id === "archived")
        ?.confirm?.groups?.map((group) => [group.type, group.message]),
    ).toEqual([
      ["TypeError", "cannot read x"],
      ["RangeError", "out of bounds"],
    ]);
  });

  it("should leave the confirm copy unchanged for a single group", () => {
    const archive = getErrorActions([target("unresolved")], i18n).find(
      (action) => action.id === "archived",
    );
    expect(archive?.confirm?.description.startsWith("Archived errors")).toBe(true);
    expect(archive?.confirm?.groups).toHaveLength(1);
  });
});
