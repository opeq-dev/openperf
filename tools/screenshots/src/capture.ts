import { mkdir } from "node:fs/promises";
import { join } from "node:path";

import { chromium } from "playwright";
import sharp from "sharp";

import { OUTPUT_DIRECTORY, OUTPUT_WIDTH, SCHEMES, SETTLE_MS, SHOTS, VIEWPORT } from "./constants";
import { environment } from "./environment";

if (!environment.session) {
  throw new Error("Set SCREENSHOTS_SESSION to the value of the better-auth.session_token cookie.");
}

const session = environment.session;
const shots = SHOTS.filter(({ name }) => process.argv.length < 3 || process.argv.includes(name));
const base = `${environment.origin}/${environment.organization}`;
const browser = await chromium.launch({ channel: "chrome" });
await mkdir(OUTPUT_DIRECTORY, { recursive: true });

await SCHEMES.reduce(async (previousScheme, scheme) => {
  await previousScheme;
  const context = await browser.newContext({
    colorScheme: scheme,
    deviceScaleFactor: 2,
    viewport: VIEWPORT,
  });
  await context.addCookies([
    {
      domain: new URL(environment.origin).hostname,
      name: "better-auth.session_token",
      path: "/",
      value: session,
    },
  ]);

  await shots.reduce(async (previousShot, shot) => {
    await previousShot;
    const page = await context.newPage();
    await page.goto(`${base}${shot.path}`);

    if (shot.follow) {
      const link = page
        .locator(`a[href*="${environment.organization}${shot.follow}"]:not([href$="/new"])`)
        .first();
      await link.waitFor();
      await page.goto(
        `${environment.origin}${await link.getAttribute("href")}${shot.search ?? ""}`,
      );
    }

    await page.waitForTimeout(SETTLE_MS);

    if (shot.scrollToBottom) {
      await page.evaluate(() => scrollTo(0, document.documentElement.scrollHeight));
    }

    await sharp(await page.screenshot(shot.clip ? { clip: shot.clip } : {}))
      .resize({ width: OUTPUT_WIDTH })
      .webp({ quality: 82 })
      .toFile(join(OUTPUT_DIRECTORY, `${shot.name}-${scheme}.webp`));
    await page.close();
  }, Promise.resolve());

  await context.close();
}, Promise.resolve());

await browser.close();
