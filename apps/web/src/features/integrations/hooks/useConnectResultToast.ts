import { useLingui } from "@lingui/react/macro";
import { toastManager } from "@openperf/deft";
import { useNavigate, useSearch } from "@tanstack/react-router";
import { useEffect } from "react";

import { getConnectErrorMessage } from "../libs";

interface UseConnectResultToastParams {
  description: string;
  title: string;
}

export const useConnectResultToast = (params: UseConnectResultToastParams) => {
  const { t, i18n } = useLingui();
  const navigate = useNavigate();
  const search = useSearch({
    from: "/$organizationSlug/settings/organization/integrations/$integration",
  });

  useEffect(() => {
    if (!search.connected && !search.error) {
      return;
    }

    toastManager.add({
      id: "integration-connect",
      ...(search.error
        ? {
            title: t`Could not connect`,
            description: getConnectErrorMessage({ error: search.error, i18n }),
            type: "danger",
          }
        : { title: params.title, description: params.description }),
    });

    void navigate({ to: ".", search: {}, replace: true });
  }, [i18n, navigate, params.description, params.title, search.connected, search.error, t]);
};
