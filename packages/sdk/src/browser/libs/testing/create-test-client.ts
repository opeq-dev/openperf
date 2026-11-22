import type { ErrorCaptureOptions } from "../../types";
import { BrowserClient } from "../client";
import { createFakeFetch } from "./create-fake-fetch";
import { readExport } from "./read-export";
import type { TestClient } from "./types";

export const createTestClient = (
  tracesSampleRate = 1,
  errorCapture: ErrorCaptureOptions = {},
): TestClient => {
  const { fetch, requests } = createFakeFetch();
  const client = new BrowserClient({
    fetch,
    errorCapture,
    options: {
      endpoint: "https://ingest.test/ingest",
      environment: "test",
      release: "1.2.0",
      serviceName: "storefront",
      token: "opf_test",
      tracesSampleRate,
    },
  });

  return {
    client,
    readExport: async () => {
      await client.flush();
      return await readExport(requests);
    },
    requests,
  };
};
