import { describe, expect, it } from "vite-plus/test";

import { rejectUserInput } from "./reject-user-input";

describe("rejectUserInput", () => {
  it.each([{ image: "https://tracker.test/pixel.gif" }, { image: null }])(
    "should reject an update that sets the image to $image",
    (body) => {
      expect(() => rejectUserInput(body, { path: "/update-user" })).toThrow(
        "Upload the avatar through /api/v1/users/me/avatar",
      );
    },
  );

  it.each([
    { body: {}, path: "/update-user" },
    { body: { image: "https://avatars.test/a.png" }, path: "/callback/:id" },
  ])("should allow $body on $path", async ({ body, path }) => {
    await expect(rejectUserInput(body, { path })).resolves.toBeUndefined();
  });
});
