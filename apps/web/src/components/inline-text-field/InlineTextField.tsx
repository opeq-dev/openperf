import { Trans } from "@lingui/react/macro";
import { Button, Field, Input, type InputProps, Textarea } from "@openperf/deft";
import { useId } from "react";

import { useInlineTextField } from "@/hooks";
import { cn } from "@/libs/tailwind";

interface InlineTextFieldProps extends Pick<InputProps, "variant"> {
  className?: string;
  disabled?: boolean;
  font?: "mono" | "sans";
  getErrorMessage?: (error: unknown) => string;
  id?: string;
  maxLength?: number;
  multiline?: boolean;
  onCommit: (next: string) => Promise<unknown>;
  placeholder?: string;
  rows?: number;
  validate?: (next: string) => Promise<string | undefined> | string | undefined;
  value: string;
}

export const InlineTextField = ({
  value,
  onCommit,
  validate,
  getErrorMessage,
  className,
  multiline = false,
  variant,
  ...props
}: InlineTextFieldProps) => {
  const field = useInlineTextField({ value, onCommit, validate, getErrorMessage, multiline });
  const statusId = useId();

  const shared = {
    ...props,
    "aria-invalid": field.error ? true : undefined,
    "aria-describedby": statusId,
    disabled: props.disabled === true || field.status === "pending",
    onBlur: () => {
      if (!props.disabled) {
        void field.commit();
      }
    },
    onChange: (event: { target: { value: string } }) => {
      field.change(event.target.value);
    },
    onKeyDown: field.handleKeyDown,
    value: field.draft,
  };

  return (
    <div className={cn("flex w-full flex-col", className)}>
      {multiline ? (
        <Textarea.Root {...shared} data-invalid={field.error ? "" : undefined} variant={variant} />
      ) : (
        <Input.Root {...shared} variant={variant} />
      )}
      <div aria-live="polite" id={statusId}>
        {field.error && (
          <div className="mt-1 flex items-start justify-between gap-2">
            <Field.Error match={true}>{field.error}</Field.Error>
            <Button.Root
              disabled={props.disabled}
              onClick={() => void field.commit()}
              size="xs"
              variant="ghost"
            >
              <Trans>Retry</Trans>
            </Button.Root>
          </div>
        )}
      </div>
    </div>
  );
};
