import { z } from "zod";

export const codeCommitResponse = z
  .object({
    sha: z.string(),
    message: z.string(),
    authorName: z.string().nullable(),
    authorEmail: z.string().nullable(),
    authorLogin: z.string().nullable(),
    authorAvatarUrl: z.string().nullable(),
    committedAt: z.iso.datetime({ offset: true }).nullable(),
    url: z.url(),
  })
  .meta({ id: "CodeCommit" });
