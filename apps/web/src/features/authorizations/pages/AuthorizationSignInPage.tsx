import { useLingui } from "@lingui/react/macro";
import { Spinner, Standalone } from "@openperf/deft";
import { getRouteApi } from "@tanstack/react-router";

import { AuthPanel } from "@/features/auth/widgets";

import { useAuthorizationClient } from "../hooks";

const route = getRouteApi("/oauth/sign-in");

export const AuthorizationSignInPage = () => {
  const { t } = useLingui();
  const search = route.useSearch();
  const client = useAuthorizationClient(search.client_id);

  return (
    <AuthPanel>
      <div className="flex items-center gap-3">
        <Spinner.Root className="shrink-0 text-accent" />
        <Standalone.Heading
          description={t`This takes a moment. Keep this tab open.`}
          title={t`Returning to ${client.name}…`}
        />
      </div>
    </AuthPanel>
  );
};
