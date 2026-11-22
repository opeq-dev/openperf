import { IntegrationError } from "../../integration-error";
import type { CreatedIssue, CreateIssueParams } from "../../types";
import type { LinearCredentials } from "./constants";
import { toLinearIntegrationError } from "./to-linear-integration-error";
import type { CreateLinearClient } from "./types";

interface CreateLinearIssueParams extends CreateIssueParams<LinearCredentials> {
  createClient: CreateLinearClient;
}

export const createLinearIssue = async (params: CreateLinearIssueParams): Promise<CreatedIssue> => {
  const client = params.createClient(params.credentials.accessToken);

  let issue: CreatedIssue | undefined;

  try {
    const payload = await client.createIssue({
      teamId: params.teamId,
      title: params.title,
      description: params.description,
    });
    issue = payload.success ? await payload.issue : undefined;
  } catch (error) {
    throw toLinearIntegrationError(error);
  }

  if (!issue) {
    throw new IntegrationError("rejected", "linear did not create the issue");
  }

  await Promise.resolve(
    client.createAttachment({
      issueId: issue.id,
      url: params.url,
      title: "OpenPerf",
      subtitle: "Error",
    }),
  ).catch(() => null);

  return { id: issue.id, identifier: issue.identifier, title: issue.title, url: issue.url };
};
