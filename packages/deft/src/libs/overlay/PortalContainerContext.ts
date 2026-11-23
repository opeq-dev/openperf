import { createContext } from "react";

export const PortalContainerContext = createContext<HTMLElement | ShadowRoot | undefined>(
  undefined,
);
