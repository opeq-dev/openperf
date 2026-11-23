import { describe, expect, it } from "vite-plus/test";

import { getSha256 } from "./getSha256";
import { getUserAvatar } from "./getUserAvatar";

const abcHash = "ba7816bf8f01cfea414140de5dae2223b00361a396177a9cb410ff61f20015ad";

describe("getUserAvatar", () => {
  it("should use gravatar with a dicebear fallback when the email is known", async () => {
    const hash = await getSha256("a@b.c");
    expect(await getUserAvatar({ avatar: undefined, email: "  A@B.c ", name: "ann" })).toEqual({
      src: `https://gravatar.com/avatar/${hash}?s=64&d=404`,
      fallbackSrc: `https://api.dicebear.com/9.x/shapes/svg?seed=${hash}`,
    });
  });

  it("should prefer the avatar the application set and ignore one that is not a web address", async () => {
    const hash = await getSha256("a@b.c");

    expect(
      await getUserAvatar({ avatar: "https://cdn.test/ann.png", email: "a@b.c", name: "ann" }),
    ).toMatchObject({ src: "https://cdn.test/ann.png" });
    expect(
      await getUserAvatar({ avatar: "javascript:alert(1)", email: "a@b.c", name: "ann" }),
    ).toMatchObject({ src: `https://gravatar.com/avatar/${hash}?s=64&d=404` });
  });

  it("should only use dicebear seeded by the hashed name when there is no email", async () => {
    expect(await getUserAvatar({ avatar: undefined, email: undefined, name: "abc" })).toEqual({
      src: undefined,
      fallbackSrc: `https://api.dicebear.com/9.x/shapes/svg?seed=${abcHash}`,
    });
  });
});
