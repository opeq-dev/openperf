import type { CreatedIssue, IssueTeam } from "../../types";

export type CreateLinearClient = (accessToken: string) => LinearApi;

export interface LinearApi {
  createAttachment(input: LinearAttachmentInput): PromiseLike<unknown>;
  createIssue(input: LinearIssueInput): PromiseLike<{
    readonly issue: PromiseLike<CreatedIssue> | undefined;
    success: boolean;
  }>;
  readonly organization: PromiseLike<{ id: string; name: string; urlKey: string }>;
  teams(variables: { first: number }): PromiseLike<{ nodes: IssueTeam[] }>;
}

interface LinearAttachmentInput {
  issueId: string;
  subtitle: string;
  title: string;
  url: string;
}

interface LinearIssueInput {
  description: string;
  teamId: string;
  title: string;
}
