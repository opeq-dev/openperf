import { Trans, useLingui } from "@lingui/react/macro";
import { Button, type ButtonProps, Tooltip } from "@openperf/deft";
import { IconUpload, IconX } from "@tabler/icons-react";
import { type ReactNode, useRef } from "react";

import { type ImagePickerErrors, useImagePreview } from "@/hooks";
import { cn } from "@/libs/tailwind";

export interface ImagePickerProps extends Pick<ButtonProps, "variant"> {
  accept: readonly string[];
  disabled?: boolean;
  errors: ImagePickerErrors;
  hint: ReactNode;
  maxBytes: number;
  name: string;
  onRemove?: () => Promise<unknown>;
  onSelect?: (file: File) => Promise<unknown>;
  shape?: "circle" | "square";
  src?: null | string;
}

export const ImagePicker = ({
  accept,
  errors,
  hint,
  maxBytes,
  name,
  src,
  disabled,
  shape = "circle",
  onSelect,
  onRemove,
  variant,
}: ImagePickerProps) => {
  const { t } = useLingui();
  const input = useRef<HTMLInputElement>(null);
  const preview = useImagePreview({ src, accept, maxBytes, errors });

  return (
    <div className="flex items-center gap-1.5">
      <input
        accept={accept.join(",")}
        aria-label={t`Choose image`}
        disabled={disabled}
        hidden={true}
        onChange={(event) => {
          const file = preview.selectFile(event.currentTarget.files?.[0]);
          event.currentTarget.value = "";

          if (file && onSelect) {
            onSelect(file).catch(preview.resetImage);
          }
        }}
        ref={input}
        type="file"
      />
      <span
        className={cn(
          "relative flex size-8 shrink-0 items-center justify-center overflow-hidden bg-control text-body-md font-medium text-muted",
          shape === "circle" ? "rounded-full" : "rounded-md",
        )}
      >
        <span aria-hidden={true}>{name.trim().charAt(0).toUpperCase()}</span>
        {preview.image && preview.image !== preview.failedSrc && (
          <img
            alt={t`Image for ${name}`}
            className="absolute inset-0 size-full object-cover"
            height={32}
            onError={preview.handleError}
            src={preview.image}
            width={32}
          />
        )}
      </span>
      <Tooltip.Root>
        <Tooltip.Trigger
          render={
            <Button.Root
              disabled={disabled}
              onClick={() => input.current?.click()}
              size="sm"
              variant={variant}
            />
          }
        >
          <IconUpload />
          <Trans>Upload</Trans>
        </Tooltip.Trigger>
        <Tooltip.Content>{hint}</Tooltip.Content>
      </Tooltip.Root>
      {preview.image && (
        <Button.Root
          aria-label={t`Remove image`}
          disabled={disabled}
          onClick={() => {
            preview.removeImage();
            onRemove?.().catch(preview.resetImage);
          }}
          shape="square"
          size="sm"
          variant="ghost"
        >
          <IconX />
        </Button.Root>
      )}
    </div>
  );
};
