import { useLingui } from "@lingui/react/macro";
import { Standalone } from "@openperf/deft";

import { useAuthorizationClient } from "@/features/authorizations/hooks";

import { useOAuthClientId } from "../../hooks";

export const SignInHeading = () => {
  const { t } = useLingui();
  const clientId = useOAuthClientId();
  const client = useAuthorizationClient(clientId);

  return (
    <Standalone.Heading
      align="center"
      description={
        clientId
          ? t`${client.name} wants to connect to your OpenPerf account.`
          : t`Errors, traces and logs of your apps in one place.`
      }
      title={clientId ? t`Sign in to continue to ${client.name}` : t`Sign in to OpenPerf`}
    />
  );
};
