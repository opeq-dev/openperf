export interface WebhookAttempt {
  durationMs: number;
  error: null | string;
  final: boolean;
  responseBody: null | string;
  responseStatus: null | number;
}

export type WebhookFetcher = (url: string, init: BunFetchRequestInit) => Promise<Response>;
