import { user } from "@openperf/server/postgres";
import type { APIError } from "better-auth/api";
import { eq } from "drizzle-orm";

import { readAuthBody } from "./read-auth-body";
import { recordUserEvent } from "./record-user-event";
import type { AuthAuditParams } from "./types";

interface RecordSignInFailureParams extends AuthAuditParams {
  error: APIError;
}

export const recordSignInFailure = async ({ error, ...params }: RecordSignInFailureParams) => {
  const { email } = readAuthBody(params.context.body);

  if (!email) {
    return;
  }

  const [found] = await params.database
    .select({ id: user.id, name: user.name, email: user.email })
    .from(user)
    .where(eq(user.email, email.toLowerCase()))
    .limit(1);

  if (found) {
    await recordUserEvent({
      ...params,
      user: found,
      event: {
        action: "auth.sign_in_failed",
        outcome: "failure",
        errorCode: error.body?.code ?? null,
        details: { method: params.context.path },
      },
    });
  }
};
