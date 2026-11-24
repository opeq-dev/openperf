import { describe, expect, it } from "bun:test";

import { waitFor } from "@testing-library/react";

import { renderHookWithProviders } from "@/testing";

import { useUserAttributeAvatar } from "./useUserAttributeAvatar";

describe("useUserAttributeAvatar", () => {
  it("should resolve the avatar of the user", async () => {
    const { result } = renderHookWithProviders(() =>
      useUserAttributeAvatar({
        avatar: "https://cdn.shop.test/ada.png",
        email: undefined,
        name: "Ada",
      }),
    );

    await waitFor(() => {
      expect(result.current?.src).toBe("https://cdn.shop.test/ada.png");
    });
  });
});
