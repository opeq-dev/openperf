import type { WebhookPayload } from "../../../platform/postgres";
import { RESPONSE_BODY_LIMIT, WEBHOOK_TIMEOUT_MS } from "../../constants";
import { type LookupHost, resolveWebhookHost } from "../../libs/address";
import { signWebhookPayload } from "../../libs/secret";
import type { WebhookAttempt, WebhookFetcher } from "./types";

interface SendWebhookRequestParams {
  fetch: WebhookFetcher;
  lookup: LookupHost;
  now: Date;
  payload: WebhookPayload;
  secret: string;
  url: string;
}

const readResponseStart = async (response: Response) => {
  const reader = response.body?.getReader();
  const decoder = new TextDecoder();
  let text = "";

  while (reader && text.length < RESPONSE_BODY_LIMIT) {
    const chunk = await reader.read();

    if (chunk.done) {
      break;
    }

    text += decoder.decode(chunk.value, { stream: true });
  }

  await reader?.cancel().catch(() => undefined);
  return text.slice(0, RESPONSE_BODY_LIMIT);
};

export const sendWebhookRequest = async (
  params: SendWebhookRequestParams,
): Promise<WebhookAttempt> => {
  const startedAt = performance.now();
  const elapsed = () => Math.round(performance.now() - startedAt);

  try {
    const host = await resolveWebhookHost({ url: params.url, lookup: params.lookup });

    if (host.blocked) {
      return {
        final: true,
        error: `The webhook host resolves to the private address ${host.blocked}`,
        responseStatus: null,
        responseBody: null,
        durationMs: elapsed(),
      };
    }

    const pinned = new URL(params.url);
    pinned.hostname = host.address.includes(":") ? `[${host.address}]` : host.address;
    const body = JSON.stringify(params.payload);
    const timestamp = Math.floor(params.now.getTime() / 1000);

    const response = await params.fetch(pinned.href, {
      method: "POST",
      redirect: "manual",
      signal: AbortSignal.timeout(WEBHOOK_TIMEOUT_MS),
      tls: { serverName: host.hostname },
      headers: {
        host: new URL(params.url).host,
        "content-type": "application/json",
        "user-agent": "OpenPerf-Webhooks/1",
        "webhook-id": params.payload.id,
        "webhook-timestamp": String(timestamp),
        "webhook-signature": signWebhookPayload({
          id: params.payload.id,
          timestamp,
          body,
          secret: params.secret,
        }),
      },
      body,
    });

    return {
      final: false,
      error: response.ok ? null : `The endpoint responded with HTTP ${response.status}`,
      responseStatus: response.status,
      responseBody: await readResponseStart(response),
      durationMs: elapsed(),
    };
  } catch (error) {
    return {
      final: false,
      error: error instanceof Error ? error.message : String(error),
      responseStatus: null,
      responseBody: null,
      durationMs: elapsed(),
    };
  }
};
