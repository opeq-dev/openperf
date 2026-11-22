import { ButtonBase } from "./ButtonBase";
import type { ButtonProps } from "./types";
import { useButtonLoading } from "./useButtonLoading";

export const Button = ({ disabled, loading, onClick, ...props }: ButtonProps) => {
  const asyncButton = useButtonLoading({ disabled, loading, onClick });

  return (
    <ButtonBase
      {...props}
      disabled={disabled}
      loading={asyncButton.loading}
      onClick={asyncButton.onClick}
    />
  );
};
