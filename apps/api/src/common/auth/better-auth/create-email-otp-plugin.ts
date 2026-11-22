import { emailQueues, type EmailSendJob } from "@openperf/server/email";
import { emailOTP } from "better-auth/plugins";

import type { JobQueueService } from "../../jobs";
import { buildEmailChangeApprovalEmail } from "./build-email-change-approval-email";
import { buildEmailChangeCodeEmail } from "./build-email-change-code-email";
import { buildSignInCodeEmail } from "./build-sign-in-code-email";

interface CreateEmailOtpPluginParams {
  appOrigin: string;
  jobs: Pick<JobQueueService, "send">;
}

const codeEmails = {
  "sign-in": buildSignInCodeEmail,
  "email-verification": buildEmailChangeApprovalEmail,
  "change-email": buildEmailChangeCodeEmail,
};

export const createEmailOtpPlugin = ({ appOrigin, jobs }: CreateEmailOtpPluginParams) => {
  return emailOTP({
    otpLength: 6,
    expiresIn: 5 * 60,
    allowedAttempts: 5,
    storeOTP: "hashed",
    changeEmail: { enabled: true, verifyCurrentEmail: true },
    sendVerificationOTP: async ({ email, otp, type }) => {
      if (type === "forget-password") {
        return;
      }

      await jobs.send({
        name: emailQueues.send,
        data: {
          message: { to: email, ...(await codeEmails[type]({ appOrigin, code: otp, email })) },
        } satisfies EmailSendJob,
      });
    },
  });
};
