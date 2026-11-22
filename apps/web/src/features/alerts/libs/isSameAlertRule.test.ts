import { describe, expect, it } from "vite-plus/test";

import { emptyAlertRuleForm } from "../constants";
import { isSameAlertRule } from "./isSameAlertRule";

describe("isSameAlertRule", () => {
  it("should treat chats and environments in another order as the same rule", () => {
    expect(
      isSameAlertRule(
        { ...emptyAlertRuleForm, integrationIds: ["a", "b"], environments: ["prod", "dev"] },
        { ...emptyAlertRuleForm, integrationIds: ["b", "a"], environments: ["dev", "prod"] },
      ),
    ).toBe(true);
  });

  it.each([
    { left: { integrationIds: ["a"] }, right: { integrationIds: ["a", "b"] } },
    { left: { environments: ["prod"] }, right: { environments: ["dev"] } },
    { left: { name: "Checkout" }, right: { name: "Payments" } },
  ])("should tell rules apart when only $left and $right differ", ({ left, right }) => {
    expect(
      isSameAlertRule({ ...emptyAlertRuleForm, ...left }, { ...emptyAlertRuleForm, ...right }),
    ).toBe(false);
  });
});
