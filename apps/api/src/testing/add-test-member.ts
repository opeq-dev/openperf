import type { NestFastifyApplication } from "@nestjs/platform-fastify";
import { z } from "zod";

import { ORGANIZATION_HEADER } from "../common/auth";
import { bindTestRequest } from "./bind-test-request";
import { postTestAuth } from "./post-test-auth";
import { signUpTestUser } from "./sign-up-test-user";

interface AddTestMemberParams {
  app: NestFastifyApplication;
  owner: { cookie: string; organizationId: string };
  role: "admin" | "member";
}

export const addTestMember = async ({ app, owner, role }: AddTestMemberParams) => {
  const member = await signUpTestUser(app);
  const invited = await postTestAuth({
    app,
    cookie: owner.cookie,
    path: "/organization/invite-member",
    payload: { email: member.email, role, organizationId: owner.organizationId },
  });
  const accepted = await postTestAuth({
    app,
    cookie: member.cookie,
    path: "/organization/accept-invitation",
    payload: { invitationId: z.object({ id: z.string() }).parse(invited.json()).id },
  });

  if (accepted.statusCode !== 200) {
    throw new Error(
      `Accepting the invitation failed with ${accepted.statusCode}: ${accepted.body}`,
    );
  }

  return {
    ...member,
    request: bindTestRequest({
      app,
      headers: { cookie: member.cookie, [ORGANIZATION_HEADER]: owner.organizationId },
    }),
  };
};
