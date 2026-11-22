import { describe, expect, it } from "vite-plus/test";

import { buildAlertEmail } from "./build-alert-email";

describe("buildAlertEmail", () => {
  it("should escape HTML in the title, summary and field values", async () => {
    const email = await buildAlertEmail({
      to: "dev@openperf.test",
      appOrigin: "https://app.test",
      organizationSlug: "acme",
      message: {
        title: "New error: <script>alert(1)</script>",
        summary: 'Cannot read "x" & <b>y</b>',
        summaryFormat: "code",
        fields: [{ label: "Culprit", value: "<img src=x onerror=alert(1)>" }],
        context: "OpenPerf",
        url: "https://app.test/acme/errors/group-1",
        tone: "firing",
      },
    });
    expect(email.html).not.toContain("<script>");
    expect(email.html).not.toContain("<img src=x");
    expect(email.html).not.toContain("<b>y</b>");
    expect(email.html).toContain("New error: &lt;script&gt;alert(1)&lt;/script&gt;");
    expect(email.html).toContain("Cannot read &quot;x&quot; &amp; &lt;b&gt;y&lt;/b&gt;");
    expect(email.html).toContain("&lt;img src=x onerror=alert(1)&gt;");
  });
});
