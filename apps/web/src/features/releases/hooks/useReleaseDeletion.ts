import { useLingui } from "@lingui/react/macro";
import { Dialog } from "@openperf/deft";
import type { DialogConfirmPayload } from "@openperf/deft";
import { useState } from "react";

import type { Release } from "@/libs/api";

import { useReleaseDelete } from "./useReleaseDelete";

interface UseReleaseDeletionParams {
  onDeleted?: () => void;
}

export const useReleaseDeletion = (params: UseReleaseDeletionParams = {}) => {
  const { t } = useLingui();
  const remove = useReleaseDelete();
  const [handle] = useState(() => Dialog.createHandle<DialogConfirmPayload>());

  return {
    handle,
    pending: remove.isPending,
    getPayload: (release: Pick<Release, "id" | "version">): DialogConfirmPayload => ({
      title: t`Delete release ${release.version}?`,
      description: t`Deploys of this release are removed. Telemetry is kept.`,
      confirmLabel: t`Delete`,
      confirmVariant: "danger",
      onConfirm: () =>
        remove.mutate(release.id, {
          onSuccess: () => {
            handle.close();
            params.onDeleted?.();
          },
        }),
    }),
  };
};

export type ReleaseDeletion = ReturnType<typeof useReleaseDeletion>;
