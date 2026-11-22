import { useLingui } from "@lingui/react/macro";
import { Dialog } from "@openperf/deft";
import type { DialogConfirmPayload } from "@openperf/deft";
import { useState } from "react";

import type { ApiTokenSummary } from "@/libs/api";

import { useApiTokenRevoke } from "./useApiTokenRevoke";

export const useApiTokenRevocation = () => {
  const { t } = useLingui();
  const revoke = useApiTokenRevoke();
  const [handle] = useState(() => Dialog.createHandle<DialogConfirmPayload>());

  return {
    handle,
    pending: revoke.isPending,
    getPayload: (token: Pick<ApiTokenSummary, "id" | "name">): DialogConfirmPayload => ({
      title: t`Revoke ${token.name}?`,
      description: t`Requests with this token fail right away. This can't be undone.`,
      confirmLabel: t`Revoke`,
      confirmVariant: "danger",
      onConfirm: () => revoke.mutate(token.id, { onSuccess: () => handle.close() }),
    }),
  };
};

export type ApiTokenRevocation = ReturnType<typeof useApiTokenRevocation>;
