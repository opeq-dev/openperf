import { setupI18n } from "@lingui/core";
import { describe, expect, it } from "vite-plus/test";

import { getErrorMessage } from "./getErrorMessage";

const i18n = setupI18n({ locale: "en", messages: { en: {} } });

describe("getErrorMessage", () => {
  it.each([
    { code: "HTTP_502", expected: "The server hit an error. Try again later." },
    { code: "HTTP_418", expected: "Something went wrong. Try again." },
    { code: "SOMETHING_NEW", expected: "Something went wrong. Try again." },
  ])("should show $expected instead of the server text for $code", ({ code, expected }) => {
    expect(
      getErrorMessage({ code, message: "Raw server text", details: null, requestId: "1" }, i18n),
    ).toBe(expected);
  });

  it.each([new Error("fetch failed"), undefined])(
    "should fall back to the generic message for %o",
    (error) => {
      expect(getErrorMessage(error, i18n)).toBe("Something went wrong. Try again.");
    },
  );
});
