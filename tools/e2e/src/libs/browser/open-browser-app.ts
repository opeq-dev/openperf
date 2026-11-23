import type { BrowserContext } from "playwright";
import { inject } from "vite-plus/test";

import { BROWSER_APP_URL, INGEST_URL, NODE_APP_URL } from "../../testing/constants";
import { toDsn } from "../api";

interface OpenBrowserAppParams {
  context: BrowserContext;
  id: string;
  replay?: boolean;
}

export const openBrowserApp = async ({ context, id, replay = false }: OpenBrowserAppParams) => {
  const { projects, release } = inject("e2e");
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
