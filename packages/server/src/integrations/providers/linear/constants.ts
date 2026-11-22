import { z } from "zod";

export const LINEAR_AUTHORIZE_URL = "https://linear.app/oauth/authorize";

export const LINEAR_TOKEN_URL = "https://api.linear.app/oauth/token";

export const LINEAR_REVOKE_URL = "https://api.linear.app/oauth/revoke";

export const linearCredentialsSchema = z.object({
  accessToken: z.string().min(1),
  refreshToken: z.string().min(1),
  expiresAt: z.iso.datetime(),
});

export type LinearCredentials = z.infer<typeof linearCredentialsSchema>;

export const linearTokenGrantSchema = z.object({
  access_token: z.string().min(1),
  refresh_token: z.string().min(1),
  expires_in: z.number().positive(),
});

export type LinearTokenGrant = z.infer<typeof linearTokenGrantSchema>;
