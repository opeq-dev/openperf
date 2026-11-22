import { appendResponseHeader, getRequest, getRequestIP } from "@tanstack/react-start/server";

import { client, ORGANIZATION_HEADER } from "@/libs/api";

import { apiOrganizationId } from "../isomorphic/apiOrganizationId.isomorph";

const readIncoming = () => {
  try {
    const request = getRequest();

    return {
      cookie: request.headers.get("cookie"),
      forwardedFor: [request.headers.get("x-forwarded-for"), getRequestIP()]
        .filter(Boolean)
        .join(", "),
      organizationId: apiOrganizationId.read(),
    };
  } catch {
    return null;
  }
};

const serverApiFetch: typeof fetch = Object.assign(
  async (input: RequestInfo | URL, init?: RequestInit): Promise<Response> => {
    const incoming = readIncoming();

    if (!incoming) {
      return fetch(input, init);
    }

    const request = new Request(input, init);
    const headers = new Headers(request.headers);

    if (incoming.cookie) {
      headers.set("cookie", incoming.cookie);
    }

    if (incoming.forwardedFor) {
      headers.set("x-forwarded-for", incoming.forwardedFor);
    }

    if (incoming.organizationId) {
      headers.set(ORGANIZATION_HEADER, incoming.organizationId);
    }

    const response = await fetch(
      new Request(request, {
        headers,
        signal: AbortSignal.any([request.signal, AbortSignal.timeout(65_000)]),
      }),
    );

    response.headers.getSetCookie().forEach((cookie) => appendResponseHeader("set-cookie", cookie));

    return response;
  },
  { preconnect: fetch.preconnect?.bind(fetch) },
);

let installed = false;

export const installServerApiFetch = () => {
  if (installed) {
    return;
  }

  installed = true;
  client.setConfig({ fetch: serverApiFetch });
};
