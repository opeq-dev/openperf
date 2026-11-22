import type { LinearCredentials, LinearTokenGrant } from "./constants";

export const toLinearCredentials = (grant: LinearTokenGrant, now: Date): LinearCredentials => ({
  accessToken: grant.access_token,
  refreshToken: grant.refresh_token,
  expiresAt: new Date(now.getTime() + grant.expires_in * 1000).toISOString(),
});
