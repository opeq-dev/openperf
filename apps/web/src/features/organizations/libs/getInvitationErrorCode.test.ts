import { describe, expect, it } from "vite-plus/test";

import { getInvitationErrorCode } from "./getInvitationErrorCode";

describe("getInvitationErrorCode", () => {
  it("should keep the code the auth server sent", () => {
    expect(
      getInvitationErrorCode(
        Object.assign(new Error("x"), {
          code: "YOU_ARE_NOT_THE_RECIPIENT_OF_THE_INVITATION",
          status: 403,
        }),
      ),
    ).toBe("YOU_ARE_NOT_THE_RECIPIENT_OF_THE_INVITATION");
  });

  it("should treat a bad request without a code as a missing or expired invitation", () => {
    expect(getInvitationErrorCode(Object.assign(new Error("x"), { code: "", status: 400 }))).toBe(
      "INVITATION_NOT_FOUND",
    );
  });

  it("should return an empty code for other failures", () => {
    expect(
      [new Error("offline"), Object.assign(new Error("x"), { code: "", status: 500 }), "x"].map(
        (error) => getInvitationErrorCode(error),
      ),
    ).toEqual(["", "", ""]);
  });
});
