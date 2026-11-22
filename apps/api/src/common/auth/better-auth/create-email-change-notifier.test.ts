import { describe, expect, it, vi } from "vite-plus/test";

import { createEmailChangeNotifier } from "./create-email-change-notifier";

const session = { user: { email: "old@openperf.test" } };

describe("createEmailChangeNotifier", () => {
  it("should notify the previous address after an email change", async () => {
    const send = vi.fn<(job: unknown) => Promise<null>>(() => Promise.resolve(null));

    await createEmailChangeNotifier({ appOrigin: "https://app.test", jobs: { send } })(
      { email: "new@openperf.test" },
      { path: "/email-otp/change-email", context: { session } },
    );

    expect(send).toHaveBeenCalledOnce();
    expect(send.mock.calls[0]?.[0]).toMatchObject({
      data: { message: { to: "old@openperf.test" } },
    });
    expect(JSON.stringify(send.mock.calls[0]?.[0])).toContain("new@openperf.test");
  });

  it.each([
    { name: "another path", context: { path: "/update-user", context: { session } } },
    {
      name: "no session",
      context: { path: "/email-otp/change-email", context: { session: null } },
    },
    { name: "no endpoint context", context: null },
  ])("should send nothing with $name", async ({ context }) => {
    const send = vi.fn<(job: unknown) => Promise<null>>(() => Promise.resolve(null));

    await createEmailChangeNotifier({ appOrigin: "https://app.test", jobs: { send } })(
      { email: "new@openperf.test" },
      context,
    );

    expect(send).not.toHaveBeenCalled();
  });
});
