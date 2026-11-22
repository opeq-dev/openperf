import { OTPField } from "@base-ui/react/otp-field";
import { useLingui } from "@lingui/react/macro";

import { cn } from "../../libs/tailwind";

export interface OtpInputProps extends Omit<OTPField.Root.Props, "children" | "length"> {
  length?: number;
}

export const OtpInput = ({ className, length = 6, ...props }: OtpInputProps) => {
  const { t } = useLingui();

  return (
    <OTPField.Root
      {...props}
      className={cn("flex w-full gap-2", className)}
      data-slot="otp-input"
      length={length}
    >
      {Array.from({ length }, (_, index) => (
        <OTPField.Input
          aria-label={index === 0 ? undefined : t`Character ${index + 1} of ${length}`}
          className={cn(
            "h-11 w-full min-w-0 rounded-md border border-subtle bg-control text-center text-heading-lg text-default tabular-nums caret-accent transition-colors duration-150 outline-none",
            "focus:border-field",
            "focus:bg-default",
            "data-invalid:ring-1",
            "data-invalid:ring-danger",
            "data-disabled:pointer-events-none",
            "data-disabled:opacity-50",
          )}
          key={index}
        />
      ))}
    </OTPField.Root>
  );
};
