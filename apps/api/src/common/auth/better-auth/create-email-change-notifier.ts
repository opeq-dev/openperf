import { emailQueues, type EmailSendJob } from "@openperf/server/email";

import type { JobQueueService } from "../../jobs";
import { buildEmailChangedEmail } from "./build-email-changed-email";

interface CreateEmailChangeNotifierParams {
  appOrigin: string;
  jobs: Pick<JobQueueService, "send">;
}

interface EmailChangeNotifierContext {
  context: { session: { user: { email: string } } | null };
  path?: string | undefined;
}

interface EmailChangeNotifierUser {
  email: string;
}

export const createEmailChangeNotifier = ({ appOrigin, jobs }: CreateEmailChangeNotifierParams) => {
  return async (user: EmailChangeNotifierUser, context: EmailChangeNotifierContext | null) => {
    if (context?.path !== "/email-otp/change-email" || !context.context.session) {
      return;
    }

    await jobs.send({
      name: emailQueues.send,
      data: {
        message: {
          to: context.context.session.user.email,
          ...(await buildEmailChangedEmail({ appOrigin, newEmail: user.email })),
        },
      } satisfies EmailSendJob,
    });
  };
};
