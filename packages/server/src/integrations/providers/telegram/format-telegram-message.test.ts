import { describe, expect, it } from "vite-plus/test";

import type { AlertMessage } from "../../types";
import { formatTelegramMessage } from "./format-telegram-message";

const formatted: AlertMessage = {
  title: "New error: <Crash> & co",
  summary: "a < b",
  summaryFormat: "text",
  fields: [{ label: "Project", value: "Shop" }],
  context: "OpenPerf · Shop",
  url: "https://app.test/errors/1",
  tone: "firing",
};

describe("formatTelegramMessage", () => {
  it("should escape HTML and link to OpenPerf", () => {
    const text = formatTelegramMessage(formatted);
    expect(text).toContain("<b>New error: &lt;Crash&gt; &amp; co</b>");
    expect(text).toContain("<b>Project:</b> Shop");
    expect(text).toContain('<a href="https://app.test/errors/1">Open in OpenPerf</a>');
  });

  it("should keep the fields while the visible text fits the limit", () => {
    const text = formatTelegramMessage({
      ...formatted,
      fields: Array.from({ length: 12 }, () => ({ label: "Field", value: "&".repeat(300) })),
    });
    expect(text.length).toBeGreaterThan(4096);
    expect(text).toContain("<b>Field:</b>");
  });

  it("should drop only the fields when the visible text is over the limit", () => {
    const text = formatTelegramMessage({
      ...formatted,
      fields: Array.from({ length: 40 }, () => ({ label: "Field", value: "&".repeat(300) })),
    });
    expect(text).not.toContain("<b>Field:</b>");
    expect(text).toContain("<b>New error: &lt;Crash&gt; &amp; co</b>");
    expect(text).toContain('<a href="https://app.test/errors/1">Open in OpenPerf</a>');
  });
});
