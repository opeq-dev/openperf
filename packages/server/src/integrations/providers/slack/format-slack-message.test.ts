import { describe, expect, it } from "vite-plus/test";

import { buildTestAlertMessage } from "../../libs/testing";
import { formatSlackMessage } from "./format-slack-message";

describe("formatSlackMessage", () => {
  it("should escape Slack markup so an alert cannot ping the channel", () => {
    const body = formatSlackMessage(
      buildTestAlertMessage({ title: "<!channel> & co", summary: "a < b" }),
    );
    expect(body.text).toBe("&lt;!channel&gt; &amp; co");
    expect(JSON.stringify(body.attachments)).not.toContain("<!channel>");
    expect(body.attachments[0]?.blocks[0]).toMatchObject({
      text: { text: "*<https://app.test/errors/1|&lt;!channel&gt; &amp; co>*\na &lt; b" },
    });
  });
});
