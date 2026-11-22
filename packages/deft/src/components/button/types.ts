import { type useRender } from "@base-ui/react/use-render";
import type { ButtonHTMLAttributes, MouseEvent, Ref } from "react";
import { type VariantProps } from "tailwind-variants";

import type { buttonStyles } from "./buttonStyles";

export interface ButtonProps
  extends
    Omit<ButtonHTMLAttributes<HTMLButtonElement>, "onClick">,
    VariantProps<typeof buttonStyles> {
  loading?: boolean;
  onClick?: (event: MouseEvent<HTMLButtonElement>) => unknown;
  ref?: Ref<HTMLButtonElement>;
  render?: useRender.ComponentProps<"button">["render"];
}
