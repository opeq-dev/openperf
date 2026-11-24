import { describe, expect, it, vi } from "bun:test";

import { InvalidInputLinearError } from "@linear/sdk";

import { createFakeLinearClient } from "../../libs/testing";
import { createLinearIssue } from "./create-linear-issue";
import type { LinearApi } from "./types";

const issue = {
  id: "I1",
  identifier: "ENG-1",
  title: "TypeError: x is undefined",
  url: "https://linear.app/acme/issue/ENG-1",
};

const params = {
  credentials: {
    accessToken: "access",
    refreshToken: "refresh",
    expiresAt: "2026-01-01T12:00:00.000Z",
  },
  teamId: "T1",
  title: "TypeError: x is undefined",
  description: "Seen 12 times",
  url: "https://app.test/errors/1",
};

const buildClient = (overrides: Partial<LinearApi> = {}) =>
  createFakeLinearClient({
    createIssue: vi.fn<LinearApi["createIssue"]>(() =>
      Promise.resolve({ success: true, issue: Promise.resolve(issue) }),
    ),
    ...overrides,
  });

describe("createLinearIssue", () => {
  it("should create the issue in the team and attach the OpenPerf link", async () => {
    const createAttachment = vi.fn<LinearApi["createAttachment"]>(() =>
      Promise.resolve({ success: true }),
    );
    await expect(
      createLinearIssue({ ...params, createClient: () => buildClient({ createAttachment }) }),
    ).resolves.toEqual(issue);
    expect(createAttachment).toHaveBeenCalledWith(
      expect.objectContaining({ issueId: "I1", url: params.url }),
    );
  });

  it("should return the issue when attaching the link fails", async () => {
    const client = buildClient({
      createAttachment: () => Promise.reject(new Error("attachment failed")),
    });
    await expect(createLinearIssue({ ...params, createClient: () => client })).resolves.toEqual(
      issue,
    );
  });

  it("should reject the call when Linear does not create the issue", async () => {
    const createAttachment = vi.fn<LinearApi["createAttachment"]>();
    await expect(
      createLinearIssue({
        ...params,
        createClient: () =>
          createFakeLinearClient({
            createIssue: () => Promise.resolve({ success: false, issue: undefined }),
            createAttachment,
          }),
      }),
    ).rejects.toMatchObject({ kind: "rejected", message: "linear did not create the issue" });
    expect(createAttachment).not.toHaveBeenCalled();
  });

  it("should translate a Linear API failure into an integration error", async () => {
    await expect(
      createLinearIssue({
        ...params,
        createClient: () =>
          buildClient({
            createIssue: () => Promise.reject(new InvalidInputLinearError()),
          }),
      }),
    ).rejects.toMatchObject({ kind: "rejected" });
  });
});
