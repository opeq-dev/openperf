import { type ReactNode, useState } from "react";

import { SidebarContext } from "./SidebarContext";

export const SidebarProvider = ({ children }: { children: ReactNode }) => {
  const [open, setOpen] = useState(false);

  return <SidebarContext value={{ open, setOpen }}>{children}</SidebarContext>;
};
