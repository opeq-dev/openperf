import type { BrowserContext } from "playwright";

import { BROWSER_APP_URL, INGEST_URL, NODE_APP_URL } from "../../testing/constants";
import { getE2eContext } from "../../testing/get-e2e-context";
import { toDsn } from "../api";

interface OpenBrowserAppParams {
  context: BrowserContext;
  id: string;
  replay?: boolean;
}

export const openBrowserApp = async ({ context, id, replay = false }: OpenBrowserAppParams) => {
  const { projects, release } = getE2eContext();
  const page = await context.newPage();
  const query = new URLSearchParams({
    dsn: toDsn(INGEST_URL, projects.browser.dsn),
    release,
    backend: NODE_APP_URL,
    id,
    replay: replay ? "1" : "0",
  });
  await page.goto(`${BROWSER_APP_URL}/?${query}`);

  return page;
};
