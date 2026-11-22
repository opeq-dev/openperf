import type { IntegrationSummary, IssueProvider } from "@/libs/api";

export type IssueIntegration = { provider: IssueProviderId } & IntegrationSummary;

export type IssueProviderId = IssueProvider;
