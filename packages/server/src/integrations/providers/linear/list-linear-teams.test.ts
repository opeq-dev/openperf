import { describe, expect, it, vi } from "bun:test";

import { AuthenticationLinearError } from "@linear/sdk";

import { createFakeLinearClient } from "../../libs/testing";
import { listLinearTeams } from "./list-linear-teams";
import type { LinearApi } from "./types";

const credentials = {
  accessToken: "access",
  refreshToken: "refresh",
  expiresAt: "2026-01-01T12:00:00.000Z",
};

describe("listLinearTeams", () => {
  it("should list the teams the token can see", async () => {
    const teams = vi.fn<LinearApi["teams"]>(() =>
      Promise.resolve({ nodes: [{ id: "T1", key: "ENG", name: "Engineering" }] }),
    );
    const createClient = vi.fn(() => createFakeLinearClient({ teams }));

    expect(await listLinearTeams({ credentials, createClient })).toEqual([
      { id: "T1", key: "ENG", name: "Engineering" },
    ]);
    expect(createClient).toHaveBeenCalledWith("access");
  });

  it("should fail with an integration error when Linear refuses the token", async () => {
    const teams = vi.fn<LinearApi["teams"]>(() => Promise.reject(new AuthenticationLinearError()));

    await expect(
      listLinearTeams({ credentials, createClient: () => createFakeLinearClient({ teams }) }),
    ).rejects.toMatchObject({ kind: "permanent" });
  });
});
