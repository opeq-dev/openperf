import { describe, expect, it } from "vite-plus/test";

import { getSha256 } from "./getSha256";
import { getUserAvatar } from "./getUserAvatar";

const abcHash = "ba7816bf8f01cfea414140de5dae2223b00361a396177a9cb410ff61f20015ad";

describe("getUserAvatar", () => {
  it("should use gravatar with a dicebear fallback when the email is known", async () => {
    const hash = await getSha256("a@b.c");
    expect(await getUserAvatar({ email: "  A@B.c ", name: "ann" })).toEqual({
      src: `https://gravatar.com/avatar/${hash}?s=64&d=404`,
      fallbackSrc: `https://api.dicebear.com/9.x/shapes/svg?seed=${hash}`,
    });
  });

  it("should only use dicebear seeded by the hashed name when there is no email", async () => {
    expect(await getUserAvatar({ email: undefined, name: "abc" })).toEqual({
      src: undefined,
      fallbackSrc: `https://api.dicebear.com/9.x/shapes/svg?seed=${abcHash}`,
    });
  });
});
