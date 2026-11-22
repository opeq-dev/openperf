import { GraphqlResponseError } from "@octokit/graphql";
import { z } from "zod";

import { IntegrationError } from "../../integration-error";
import type { BlameRange } from "../../types";
import type { GithubClient } from "./constants";
import { splitGithubRepository } from "./split-github-repository";
import { toGithubIntegrationError } from "./to-github-integration-error";

const BLAME_QUERY = `
  query BlameFile($owner: String!, $repo: String!, $ref: String!, $path: String!) {
    repository(owner: $owner, name: $repo) {
      object(expression: $ref) {
        ... on Commit {
          blame(path: $path) {
            ranges {
              startingLine
              endingLine
              commit {
                oid
                message
                committedDate
                url
                author {
                  name
                  email
                  avatarUrl
                  user {
                    login
                  }
                }
              }
            }
          }
        }
      }
    }
  }
`;

const blameResponseSchema = z.object({
  repository: z
    .object({
      object: z
        .object({
          blame: z
            .object({
              ranges: z.array(
                z.object({
                  startingLine: z.number().int(),
                  endingLine: z.number().int(),
                  commit: z.object({
                    oid: z.string(),
                    message: z.string(),
                    committedDate: z.string(),
                    url: z.string(),
                    author: z
                      .object({
                        name: z.string().nullable(),
                        email: z.string().nullable(),
                        avatarUrl: z.string().nullable(),
                        user: z.object({ login: z.string() }).nullable(),
                      })
                      .nullable(),
                  }),
                }),
              ),
            })
            .optional(),
        })
        .nullable(),
    })
    .nullable(),
});

interface BlameGithubFileParams {
  client: GithubClient;
  path: string;
  ref: string;
  repository: string;
}

export const blameGithubFile = async (
  params: BlameGithubFileParams,
): Promise<BlameRange[] | null> => {
  let response: unknown;

  try {
    response = await params.client.graphql(BLAME_QUERY, {
      ...splitGithubRepository(params.repository),
      ref: params.ref,
      path: params.path,
    });
  } catch (error) {
    if (
      !(error instanceof GraphqlResponseError) ||
      !error.errors?.every((item) => item.type === "NOT_FOUND")
    ) {
      throw toGithubIntegrationError(error);
    }

    response = null;
  }

  const parsed = blameResponseSchema.nullable().safeParse(response);

  if (!parsed.success) {
    throw new IntegrationError("rejected", "github returned an unexpected blame response");
  }

  const blame = parsed.data?.repository?.object?.blame;

  if (!blame) {
    return null;
  }

  return blame.ranges.map((range) => ({
    startingLine: range.startingLine,
    endingLine: range.endingLine,
    commit: {
      sha: range.commit.oid,
      message: range.commit.message,
      authorName: range.commit.author?.name ?? null,
      authorEmail: range.commit.author?.email ?? null,
      authorLogin: range.commit.author?.user?.login ?? null,
      authorAvatarUrl: range.commit.author?.avatarUrl ?? null,
      committedAt: range.commit.committedDate,
      url: range.commit.url,
    },
  }));
};
