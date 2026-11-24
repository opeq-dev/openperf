import { describe, expect, it } from "bun:test";

import { buildTestAlertMessage, createFetchMock } from "../../libs/testing";
import { sendSlackAlert } from "./send-slack-alert";

const send = (response: Response) => {
  const fetch = createFetchMock(response);
  const sent = sendSlackAlert({
    credentials: { webhookUrl: "https://hooks.slack.com/services/T/B/x" },
    message: buildTestAlertMessage(),
    fetch,
  });
  return { fetch, sent };
};

describe("sendSlackAlert", () => {
  it("should post the message to the webhook", async () => {
    const { fetch, sent } = send(new Response("ok"));

    await sent;

    expect(fetch.mock.calls[0]?.[0]).toBe("https://hooks.slack.com/services/T/B/x");
  });

  it.each([
    { status: 404, kind: "permanent" },
    { status: 400, kind: "rejected" },
    { status: 503, kind: "retryable" },
  ])("should fail as $kind when Slack responds $status", async ({ status, kind }) => {
    await expect(send(new Response("no_service", { status })).sent).rejects.toMatchObject({
      kind,
      message: `slack responded ${status}: no_service`,
    });
  });
});
