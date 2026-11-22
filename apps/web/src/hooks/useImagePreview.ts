import { useLingui } from "@lingui/react/macro";
import { toastManager } from "@openperf/deft";
import { useEffect, useState } from "react";

import type { ImagePickerErrors } from "./types";

interface UseImagePreviewParams {
  accept: readonly string[];
  errors: ImagePickerErrors;
  maxBytes: number;
  src?: null | string;
}

export const useImagePreview = ({ src, accept, maxBytes, errors }: UseImagePreviewParams) => {
  const { t } = useLingui();
  const [preview, setPreview] = useState<string>();
  const [removed, setRemoved] = useState(false);
  const [failedSrc, setFailedSrc] = useState<string>();
  const image = removed ? undefined : (preview ?? src);

  useEffect(
    () => () => {
      if (preview) {
        URL.revokeObjectURL(preview);
      }
    },
    [preview],
  );

  const selectFile = (file?: File) => {
    if (!file) {
      return undefined;
    }

    if (!accept.includes(file.type)) {
      toastManager.add({
        id: "image-picker",
        title: t`Unsupported image format`,
        description: errors.type,
        type: "danger",
      });
      return undefined;
    }

    if (file.size > maxBytes) {
      toastManager.add({
        id: "image-picker",
        title: t`Image is too large`,
        description: errors.size,
        type: "danger",
      });
      return undefined;
    }

    setRemoved(false);
    setPreview(URL.createObjectURL(file));
    return file;
  };

  const removeImage = () => {
    setPreview(undefined);
    setRemoved(true);
  };

  const resetImage = () => {
    setPreview(undefined);
    setRemoved(false);
  };

  const handleError = () => {
    setFailedSrc(image ?? undefined);

    if (preview === image) {
      toastManager.add({
        id: "image-picker",
        title: t`Could not read this image`,
        description: t`Choose another file.`,
        type: "danger",
      });
    }
  };

  return { image, failedSrc, selectFile, removeImage, resetImage, handleError };
};
