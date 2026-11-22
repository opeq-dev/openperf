import { Button as BaseButton } from "@base-ui/react/button";

import { cn } from "../../libs/tailwind";
import { Spinner } from "../spinner";
import { buttonStyles } from "./buttonStyles";
import type { ButtonProps } from "./types";

export const ButtonBase = ({
  children,
  className,
  disabled,
  variant,
  size = "md",
  shape,
  loading = false,
  onClick,
  ref,
  render,
  type,
  ...rest
}: ButtonProps) => {
  const computedDisabled = disabled === true || loading;
  const { base, label } = buttonStyles({ variant, size, shape, loading });

  return (
    <BaseButton
      {...rest}
      aria-busy={loading || undefined}
      className={cn(base(), className)}
      data-slot="button"
      data-variant={variant ?? "default"}
      disabled={computedDisabled}
      nativeButton={!render}
      onClick={(event) => {
        if (computedDisabled) {
          return undefined;
        }

        return onClick?.(event);
      }}
      ref={ref}
      render={render}
      type={render ? type : (type ?? "button")}
    >
      {loading ? (
        <>
          <span className="absolute inset-0 flex items-center justify-center">
            <Spinner.Root />
          </span>
          <span className={cn(label(), "opacity-0")}>{children}</span>
        </>
      ) : (
        children
      )}
    </BaseButton>
  );
};
