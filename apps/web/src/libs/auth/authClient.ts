import { oauthProviderClient } from "@better-auth/oauth-provider/client";
import { passkeyClient } from "@better-auth/passkey/client";
import {
  emailOTPClient,
  inferAdditionalFields,
  lastLoginMethodClient,
  organizationClient,
} from "better-auth/client/plugins";
import { createAuthClient } from "better-auth/react";

import { client } from "@/libs/api";
import { resolveApiOrigin } from "@/libs/public-env";

import { createInitialOAuthQueryPlugin } from "./createInitialOAuthQueryPlugin";

export const authClient = createAuthClient({
  baseURL: `${resolveApiOrigin()}/api/auth`,
  fetchOptions: {
    customFetchImpl: (input, init) => (client.getConfig().fetch ?? fetch)(input, init),
  },
  plugins: [
    organizationClient(),
    emailOTPClient(),
    passkeyClient(),
    lastLoginMethodClient(),
    oauthProviderClient(),
    createInitialOAuthQueryPlugin(),
    inferAdditionalFields({
      user: { alertEmailEnabled: { type: "boolean", required: false, input: true } },
    }),
  ],
});
