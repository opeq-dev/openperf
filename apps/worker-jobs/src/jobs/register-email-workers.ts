import {
  type EmailConfig,
  emailQueues,
  type EmailSendJob,
  sendEmail,
} from "@openperf/server/email";
import { logger } from "@openperf/server/logging";
import { type createBoss, handleJobs } from "@openperf/server/postgres";

interface RegisterEmailWorkersParams {
  boss: ReturnType<typeof createBoss>;
  config: EmailConfig;
  logSkippedContent: boolean;
}

const log = logger.child({ module: "email-workers" });

export const registerEmailWorkers = async (params: RegisterEmailWorkersParams) => {
  await params.boss.work(
    emailQueues.send,
    handleJobs<EmailSendJob>(async (job) => {
      const status = await sendEmail({
        config: params.config,
        message: job.data.message,
        idempotencyKey: job.id,
      });

      if (status === "skipped") {
        log.warn(
          {
            subject: job.data.message.subject,
            ...(params.logSkippedContent
              ? { to: job.data.message.to, text: job.data.message.text }
              : {}),
          },
          "Skipped an email because RESEND_API_KEY or EMAIL_FROM is not set",
        );
      }
    }),
  );
};
