import { Dialog as BaseDialog } from "@base-ui/react/dialog";
import { useMediaQuery } from "@base-ui/react/unstable-use-media-query";
import { useLingui } from "@lingui/react/macro";
import { type HTMLAttributes, use, useEffect } from "react";

import { PortalContainerContext } from "../../libs/overlay";
import { cn } from "../../libs/tailwind";
import { SidebarContext } from "./SidebarContext";

export const SidebarRoot = ({ children, className, ...props }: HTMLAttributes<HTMLElement>) => {
  const { t } = useLingui();
  const { open, setOpen } = use(SidebarContext);
  const isDesktop = useMediaQuery("(min-width: 900px)", { noSsr: true });
  const ariaLabel = props["aria-label"] ?? t`Navigation`;

  useEffect(() => {
    if (isDesktop && open) {
      setOpen(false);
    }
  }, [isDesktop, open, setOpen]);

  return (
    <>
      <aside
        {...props}
        aria-label={ariaLabel}
        className={cn(
          "sticky top-0 hidden h-dvh w-sidebar shrink-0 flex-col gap-px bg-inset px-2.5 py-3 text-body-md",
          "md:flex",
          className,
        )}
        data-open={open ? "" : undefined}
        data-slot="sidebar"
      >
        {children}
      </aside>
      <BaseDialog.Root onOpenChange={setOpen} open={open}>
        <BaseDialog.Portal container={use(PortalContainerContext)}>
          <BaseDialog.Backdrop
            className={cn(
              "fixed inset-0 z-40 bg-scrim transition-opacity duration-200",
              "data-starting-style:opacity-0",
              "data-ending-style:opacity-0",
              "md:hidden",
            )}
          />
          <BaseDialog.Popup
            {...props}
            aria-label={ariaLabel}
            className={cn(
              "fixed inset-y-0 left-0 z-50 flex w-sidebar flex-col gap-px bg-inset px-2.5 py-3 text-body-md shadow-floating transition-transform duration-200 ease-out-smooth outline-none",
              "data-starting-style:-translate-x-full",
              "data-ending-style:-translate-x-full",
              "md:hidden",
              className,
            )}
            data-open={open ? "" : undefined}
            data-slot="sidebar"
            render={<aside />}
          >
            <BaseDialog.Close aria-label={t`Close navigation`} className="sr-only" />
            {children}
          </BaseDialog.Popup>
        </BaseDialog.Portal>
      </BaseDialog.Root>
    </>
  );
};
