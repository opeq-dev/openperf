import { describe, expect, it } from "bun:test";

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

  it("should escape Slack markup in the fields", () => {
    expect(
      formatSlackMessage(
        buildTestAlertMessage({ fields: [{ label: "<Release>", value: "<!here>" }] }),
      ).attachments[0]?.blocks[1],
    ).toEqual({
      type: "section",
      fields: [{ type: "mrkdwn", text: "*&lt;Release&gt;*\n&lt;!here&gt;" }],
    });
  });
});
