import type { BrowserContext } from "playwright";
import { inject } from "vite-plus/test";

import { BROWSER_APP_URL, INGEST_URL, NODE_APP_URL } from "../../testing/constants";
import { toDsn } from "../api";

interface OpenBrowserAppParams {
  context: BrowserContext;
  id: string;
}

export const openBrowserApp = async ({ context, id }: OpenBrowserAppParams) => {
  const { projects, release } = inject("e2e");
  const page = await context.newPage();
  const query = new URLSearchParams({
    dsn: toDsn(INGEST_URL, projects.browser.dsn),
    release,
    backend: NODE_APP_URL,
    id,
  });
  await page.goto(`${BROWSER_APP_URL}/?${query}`);

  return page;
};
