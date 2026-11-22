import { useLingui } from "@lingui/react/macro";
import { useQuery } from "@tanstack/react-query";
import { useRouteContext } from "@tanstack/react-router";

import { authorizationClientQueryOptions } from "../api";
import { clientBrandLogos } from "../constants";

export const useAuthorizationClient = (clientId: string) => {
  const { t } = useLingui();
  const { session } = useRouteContext({ from: "__root__" });
  const client = useQuery({
    ...authorizationClientQueryOptions(clientId, Boolean(session)),
    enabled: Boolean(clientId),
  });
  const brandLogo = clientBrandLogos.find(([prefix]) => clientId.startsWith(prefix))?.[1];

  return {
    brandLogo,
    logoUrl:
      !brandLogo && clientId.startsWith("https://")
        ? (client.data?.logo_uri ?? undefined)
        : undefined,
    name: client.data?.client_name ?? t`An app`,
  };
};
