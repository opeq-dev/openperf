import { createIsomorphicFn } from "@tanstack/react-start";

import { client, installApiErrorStatus, ORGANIZATION_HEADER } from "@/libs/api";

import { apiOrganizationId } from "./apiOrganizationId.isomorph";

export const ensureApiFetch = createIsomorphicFn()
  .server(async () => {
    installApiErrorStatus();
    const { installServerApiFetch } = await import("../server/installApiFetch.server");
    installServerApiFetch();
  })
  .client(() => {
    installApiErrorStatus();

    if (client.getConfig().fetch) {
      return Promise.resolve();
    }

    client.setConfig({
      fetch: Object.assign(
        async (input: RequestInfo | URL, init?: RequestInit): Promise<Response> => {
          const request = new Request(input, init);
          const organizationId = apiOrganizationId.read();

          if (organizationId) {
            request.headers.set(ORGANIZATION_HEADER, organizationId);
          }

          return fetch(request);
        },
        { preconnect: fetch.preconnect?.bind(fetch) },
      ),
    });

    return Promise.resolve();
  });
