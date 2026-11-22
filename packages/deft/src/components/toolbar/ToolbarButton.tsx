import { Toolbar as BaseToolbar } from "@base-ui/react/toolbar";

import { ButtonBase, type ButtonProps, useButtonLoading } from "../button";

export interface ToolbarButtonProps extends ButtonProps {}

export const ToolbarButton = ({
  children,
  disabled,
  loading,
  onClick,
  render,
  shape,
  size = "sm",
  variant = "ghost",
  ...props
}: ToolbarButtonProps) => {
  const asyncButton = useButtonLoading({ disabled, loading, onClick });

  return (
    <BaseToolbar.Button
      {...props}
      disabled={disabled === true || asyncButton.loading}
      focusableWhenDisabled={false}
      nativeButton={!render}
      onClick={asyncButton.onClick}
      render={
        <ButtonBase
          loading={asyncButton.loading}
          render={render}
          shape={shape}
          size={size}
          variant={variant}
        >
          {children}
        </ButtonBase>
      }
    />
  );
};
