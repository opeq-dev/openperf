import type { HTMLAttributes } from "react";

import { cn } from "../../libs/tailwind";
import type { BackdropImage } from "./types";

export interface BackdropRootProps extends HTMLAttributes<HTMLDivElement> {
  image?: BackdropImage;
}

export const BackdropRoot = ({ className, image, style, ...props }: BackdropRootProps) => (
  <div
    {...props}
    aria-hidden={true}
    className={cn(
      "pointer-events-none fixed inset-x-0 bottom-0 -z-10 opacity-9",
      "h-[46vh]",
      "mask-[linear-gradient(transparent,#000_70%)]",
      "dark:opacity-10",
      "md:in-data-[slot=shell]:left-sidebar",
      image
        ? cn("bg-bottom bg-no-repeat saturate-60", "bg-size-[100%_auto]", "max-md:bg-cover")
        : cn(
            "bg-center",
            "bg-size-[18px_18px]",
            "bg-[radial-gradient(circle_at_center,var(--fg-secondary)_1px,transparent_1px)]",
          ),
      className,
    )}
    data-slot="backdrop"
    style={
      image
        ? {
            backgroundImage: `image-set(url("${image.avif}") type("image/avif"), url("${image.webp}") type("image/webp"))`,
            ...style,
          }
        : style
    }
  />
);
