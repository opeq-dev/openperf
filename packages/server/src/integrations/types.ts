import type { z } from "zod";

import type { Fetcher } from "../platform/http";
import type {
  AlertProvider,
  CodeProvider,
  integration,
  IntegrationCapability,
  IntegrationProvider,
  IssueProvider,
} from "../platform/postgres";

export interface AlertMessage {
  context: string;
  fields: AlertMessageField[];
  summary: string;
  summaryFormat: "code" | "text";
  title: string;
  tone: AlertTone;
  url: string;
}

export interface AlertMessageField {
  label: string;
  value: string;
}

export type AlertTone = "firing" | "info" | "resolved";

export type AnyIntegrationDefinition = IntegrationDefinition<
  IntegrationProvider,
  IntegrationEnvSchema,
  IntegrationCredentials
>;

export interface BlameRange {
  commit: CodeCommit;
  endingLine: number;
  startingLine: number;
}

export interface BuildFileUrlParams {
  line: null | number;
  path: string;
  ref: string;
  repositoryUrl: string;
}

export type CallbackQuery = Readonly<Record<string, string | undefined>>;

export interface CodeCommit {
  authorAvatarUrl: null | string;
  authorEmail: null | string;
  authorLogin: null | string;
  authorName: null | string;
  committedAt: null | string;
  message: string;
  sha: string;
  url: string;
}

export interface CodeIntegration {
  code: CodeRuntime | null;
  found: typeof integration.$inferSelect;
}

export interface CodeRepository {
  defaultBranch: string;
  externalId: string;
  name: string;
  url: string;
}

export interface CodeRuntime extends CodeCapability {
  provider: CodeProvider;
}

export interface CommitComparison {
  commits: CodeCommit[];
  totalCommits: number;
}

export interface ConnectedChannel<TCredentials> {
  credentials: TCredentials;
  externalId: string;
  name: string;
  workspace: null | string;
}

export type ConnectErrorCode =
  | "access_denied"
  | "install_requested"
  | "installation_forbidden"
  | "missing_code"
  | "missing_installation"
  | "provider_error";

export type ConnectKind = ConnectStrategy["kind"];

export type ConnectStrategy = DeepLinkConnect | RedirectConnect;

export interface CreatedIssue {
  id: string;
  identifier: string;
  title: string;
  url: string;
}

export interface CreateIssueParams<TCredentials> {
  credentials: TCredentials;
  description: string;
  teamId: string;
  title: string;
  url: string;
}

export interface CredentialVault<TCredentials> {
  open(sealed: string): TCredentials;
  seal(credentials: TCredentials): string;
}

export interface ExchangeInstallationParams {
  code: string;
  installationId: string;
}

export interface ExchangeParams {
  code: string;
  redirectUri: string;
}

export type InboundEvent<TCredentials> =
  | {
      channel: ConnectedChannel<TCredentials>;
      reply(organizationName: null | string): unknown;
      token: string;
      type: "connect";
    }
  | {
      credentials: TCredentials;
      fromExternalId: string;
      toExternalId: string;
      type: "migrate";
    }
  | { error: null | string; externalId: string; type: "status" };

export type InboundHeaders = Record<string, string | string[] | undefined>;

export type IntegrationConfig<TEnv extends IntegrationEnvSchema> = Record<
  keyof z.output<TEnv>,
  string
>;

export type IntegrationCredentials = Record<string, string>;

export interface IntegrationDefinition<
  TProvider extends IntegrationProvider,
  TEnv extends IntegrationEnvSchema,
  TCredentials extends IntegrationCredentials,
> {
  credentials: z.ZodType<TCredentials>;
  env: TEnv;
  id: TProvider;
  setup(
    context: IntegrationContext<IntegrationConfig<TEnv>, TCredentials>,
  ): IntegrationSetup<TProvider>;
}

export type IntegrationEnvSchema = z.ZodObject<Record<string, z.ZodType<string | undefined>>>;

export type IntegrationErrorKind = "permanent" | "rate_limited" | "rejected" | "retryable";

export interface Integrations {
  alerts(provider: IntegrationProvider): AlertsCapability | null;
  code(provider: IntegrationProvider): CodeRuntime | null;
  connect(provider: IntegrationProvider): ConnectRuntime | null;
  inbound(provider: IntegrationProvider): InboundCapability | null;
  issues(provider: IntegrationProvider): IssuesRuntime | null;
  providers: IntegrationProviderInfo[];
}

export interface IssuesRuntime extends IssuesCapability {
  provider: IssueProvider;
}

export interface IssueTeam {
  id: string;
  key: string;
  name: string;
}

export interface OauthCallback {
  code: string;
  state: string;
}

export interface RepositorySyncJob {
  integrationId: string;
  organizationId: string;
}

export type SealedChannel = ConnectedChannel<string>;

export interface SendAlertParams<TCredentials> {
  credentials: TCredentials;
  message: AlertMessage;
}

interface AlertsCapability {
  send(params: SendAlertParams<string>): Promise<void>;
}

interface BlameFileParams {
  credentials: string;
  path: string;
  ref: string;
  repository: string;
}

interface CodeCapability {
  blameFile(params: BlameFileParams): Promise<BlameRange[] | null>;
  buildFileUrl(params: BuildFileUrlParams): string;
  compareCommits(params: CompareCommitsParams): Promise<CommitComparison | null>;
  listRepositories(credentials: string): Promise<CodeRepository[]>;
}

interface CompareCommitsParams {
  base: string;
  credentials: string;
  head: string;
  repository: string;
}

type ConnectCallback =
  | { complete(): Promise<{ error: ConnectErrorCode } | SealedChannel>; state: string }
  | { error: ConnectErrorCode };

interface ConnectCallbackParams {
  callbackUrl: string;
  query: CallbackQuery;
}

interface ConnectRuntime {
  callback: ((params: ConnectCallbackParams) => ConnectCallback) | null;
  kind: ConnectKind;
  revoke: ((credentials: string) => Promise<void>) | null;
  start(params: ConnectStartParams): string;
}

interface ConnectStartParams {
  callbackUrl: string;
  state: string;
}

interface DeepLinkConnect {
  kind: "deep-link";
  start(params: ConnectStartParams): string;
}

interface InboundCapability {
  receive(body: unknown): InboundEvent<string> | null;
  register(url: string): Promise<void>;
  verify(headers: InboundHeaders): boolean;
}

interface IntegrationContext<TConfig, TCredentials> extends CredentialVault<TCredentials> {
  config: TConfig;
  fetch: Fetcher;
  now(): Date;
}

interface IntegrationProviderInfo {
  capabilities: IntegrationCapability[];
  connect: ConnectKind | null;
  provider: IntegrationProvider;
}

type IntegrationSetup<TProvider extends IntegrationProvider> = {
  connect: ConnectStrategy;
  inbound?: InboundCapability;
  revoke?: (credentials: string) => Promise<void>;
} & (TProvider extends AlertProvider ? { alerts: AlertsCapability } : { alerts?: never }) &
  (TProvider extends IssueProvider ? { issues: IssuesCapability } : { issues?: never }) &
  (TProvider extends CodeProvider ? { code: CodeCapability } : { code?: never });

interface IssuesCapability {
  createIssue(params: CreateIssueParams<string>): Promise<CreatedIssue>;
  listTeams(credentials: string): Promise<IssueTeam[]>;
  refreshCredentials(credentials: string): Promise<null | string>;
}

interface RedirectConnect {
  callback(params: ConnectCallbackParams): ConnectCallback;
  kind: "app-install" | "oauth";
  start(params: ConnectStartParams): string;
}

export type { Fetcher };
