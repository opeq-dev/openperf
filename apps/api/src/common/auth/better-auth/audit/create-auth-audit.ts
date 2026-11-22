import type { GenericEndpointContext, HookEndpointContext } from "@better-auth/core";
import { APIError } from "better-auth/api";

import { readAuthBody } from "./read-auth-body";
import { recordConsent } from "./record-consent";
import { recordSessionEvent } from "./record-session-event";
import { recordSignInFailure } from "./record-sign-in-failure";
import { recordUserEvent } from "./record-user-event";
import type { AuthAuditDeps } from "./types";

const signInPaths: ReadonlySet<string> = new Set([
  "/sign-in/email-otp",
  "/callback/:id",
  "/passkey/verify-authentication",
]);

interface CreateAuthAuditParams extends AuthAuditDeps {}

export const createAuthAudit = (params: CreateAuthAuditParams) => ({
  before: async (context: GenericEndpointContext) => {
    if (context.path === "/sign-out") {
      await recordSessionEvent({ ...params, context });
    }
  },
  after: async (context: GenericEndpointContext & Pick<HookEndpointContext, "context">) => {
    const { newSession, returned } = context.context;

    if (returned instanceof APIError) {
      if (signInPaths.has(context.path)) {
        await recordSignInFailure({ ...params, context, error: returned });
      }
    } else if (newSession && signInPaths.has(context.path)) {
      await recordUserEvent({
        ...params,
        context,
        user: newSession.user,
        event: { action: "auth.signed_in", details: { method: context.path } },
      });
    } else if (context.path === "/oauth2/consent" && readAuthBody(context.body).accept) {
      await recordConsent({ ...params, context });
    } else if (context.path !== "/sign-out") {
      await recordSessionEvent({ ...params, context });
    }
  },
});
