import { Trans, useLingui } from "@lingui/react/macro";

import { ImagePicker, type ImagePickerProps } from "@/components/image-picker";

const IMAGE_UPLOAD_TYPES = ["image/png", "image/jpeg", "image/webp"] as const;

const IMAGE_UPLOAD_MAX_BYTES = 5 * 1024 * 1024;

type SettingsImagePickerProps = Omit<ImagePickerProps, "accept" | "errors" | "hint" | "maxBytes">;

export const SettingsImagePicker = (props: SettingsImagePickerProps) => {
  const { t } = useLingui();

  return (
    <ImagePicker
      {...props}
      accept={IMAGE_UPLOAD_TYPES}
      errors={{
        type: t`Choose a PNG, JPG or WebP image.`,
        size: t`Choose an image smaller than 5 MB.`,
      }}
      hint={<Trans>PNG, JPG or WebP · 5 MB</Trans>}
      maxBytes={IMAGE_UPLOAD_MAX_BYTES}
    />
  );
};
