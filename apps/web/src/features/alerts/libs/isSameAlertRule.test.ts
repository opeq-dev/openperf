import { describe, expect, it } from "bun:test";

import { emptyAlertRuleForm } from "../constants";
import type { AlertRuleFormValues } from "../types";
import { isSameAlertRule } from "./isSameAlertRule";

const cases: { left: Partial<AlertRuleFormValues>; right: Partial<AlertRuleFormValues> }[] = [
  { left: { integrationIds: ["a"] }, right: { integrationIds: ["a", "b"] } },
  { left: { environments: ["prod"] }, right: { environments: ["dev"] } },
  { left: { name: "Checkout" }, right: { name: "Payments" } },
];

describe("isSameAlertRule", () => {
  it("should treat chats and environments in another order as the same rule", () => {
    expect(
      isSameAlertRule(
        { ...emptyAlertRuleForm, integrationIds: ["a", "b"], environments: ["prod", "dev"] },
        { ...emptyAlertRuleForm, integrationIds: ["b", "a"], environments: ["dev", "prod"] },
      ),
    ).toBe(true);
  });

  it.each(cases)("should tell rules apart when only $left and $right differ", ({ left, right }) => {
    expect(
      isSameAlertRule({ ...emptyAlertRuleForm, ...left }, { ...emptyAlertRuleForm, ...right }),
    ).toBe(false);
  });
});
