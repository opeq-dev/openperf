import type { CodeMapping, CodeProvider, IntegrationSummary } from "@/libs/api";

export type CodeIntegration = { provider: CodeProviderId } & IntegrationSummary;

export interface CodeMappingDialogPayload {
  mapping: CodeMapping | null;
}

export type CodeProviderId = CodeProvider;
