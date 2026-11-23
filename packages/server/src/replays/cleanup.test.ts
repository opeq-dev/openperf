import { describe, expect, it, vi } from "vite-plus/test";

import { deleteExpiredReplays } from "./delete-expired-replays";
import { deleteProjectReplays } from "./delete-project-replays";

const NOW = Date.parse("2026-11-22T03:45:00.000Z");

const createStorage = (keys: string[]) => {
  const remaining = new Set(keys);

  return {
    remaining,
    storage: {
      delete: vi.fn<(key: string) => Promise<void>>((key) => {
        remaining.delete(key);
        return Promise.resolve();
      }),
      list: vi.fn<(input: { continuationToken?: string; prefix: string }) => Promise<object>>(
        ({ continuationToken, prefix }) => {
          const matched = [...remaining].filter((key) => key.startsWith(prefix));
          const page = continuationToken ? matched : matched.slice(0, 1);

          return Promise.resolve({
            contents: page.map((key) => ({ key })),
            isTruncated: !continuationToken && matched.length > 1,
            nextContinuationToken: "next",
          });
        },
      ),
    },
  };
};

describe("replay cleanup", () => {
  it("should delete every page of segments older than 30 days and keep the newer ones", async () => {
    const { remaining, storage } = createStorage([
      "replays/2026-10-22/project-a/session/0.json.gz",
      "replays/2026-10-22/project-a/session/1.json.gz",
      "replays/2026-10-16/project-b/session/0.json.gz",
      "replays/2026-10-23/project-a/session/0.json.gz",
      "replays/2026-11-22/project-a/session/0.json.gz",
      "source-maps/project-a/1.map",
    ]);

    await deleteExpiredReplays({ nowMs: NOW, storage });

    expect([...remaining]).toEqual([
      "replays/2026-10-23/project-a/session/0.json.gz",
      "replays/2026-11-22/project-a/session/0.json.gz",
      "source-maps/project-a/1.map",
    ]);
  });

  it("should delete the segments of one project from every day that can still hold them", async () => {
    const { remaining, storage } = createStorage([
      "replays/2026-11-23/project-a/session/0.json.gz",
      "replays/2026-11-22/project-a/session/0.json.gz",
      "replays/2026-10-16/project-a/session/0.json.gz",
      "replays/2026-11-22/project-ab/session/0.json.gz",
      "replays/2026-11-22/project-b/session/0.json.gz",
    ]);

    await deleteProjectReplays({ nowMs: NOW, projectId: "project-a", storage });

    expect([...remaining]).toEqual([
      "replays/2026-11-22/project-ab/session/0.json.gz",
      "replays/2026-11-22/project-b/session/0.json.gz",
    ]);
  });
});
