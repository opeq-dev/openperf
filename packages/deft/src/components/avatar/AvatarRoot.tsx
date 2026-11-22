import { Avatar as BaseAvatar } from "@base-ui/react/avatar";
import type { ReactNode } from "react";
import { type VariantProps } from "tailwind-variants";

import { cn } from "../../libs/tailwind";
import { avatarStyles } from "./avatarStyles";

export interface AvatarRootProps
  extends Omit<BaseAvatar.Root.Props, "children">, VariantProps<typeof avatarStyles> {
  alt?: string;
  children?: ReactNode;
  src?: string;
}

export const AvatarRoot = ({
  alt,
  children,
  className,
  shape,
  size,
  src,
  tone,
  ...props
}: AvatarRootProps) => {
  const { root, image, fallback } = avatarStyles({ shape, size, tone });

  return (
    <BaseAvatar.Root {...props} className={cn(root(), className)} data-slot="avatar">
      {src && (
        <BaseAvatar.Image alt={alt} className={image()} referrerPolicy="no-referrer" src={src} />
      )}
      <BaseAvatar.Fallback className={fallback()}>{children}</BaseAvatar.Fallback>
    </BaseAvatar.Root>
  );
};
