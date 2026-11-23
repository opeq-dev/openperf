import { IconBrandGithub } from "@tabler/icons-react";
import { cn } from "cn";
import { buttonVariants } from "fumadocs-ui/components/ui/button";
import { useHomeLayout } from "fumadocs-ui/layouts/home";
import type { ComponentProps } from "react";

import { GITHUB_URL } from "@/constants";

export const SiteHeader = (props: ComponentProps<"header">) => {
  const { slots } = useHomeLayout();

  return (
    <header
      {...props}
      className={cn(
        "relative z-10 mx-auto flex h-14 w-full max-w-6xl items-center gap-3 px-6",
        props.className,
      )}
    >
      <slots.navTitle className="inline-flex items-center gap-2.5 font-semibold" />
      <div className="ms-auto flex items-center gap-1.5">
        {slots.searchTrigger && (
          <>
            <slots.searchTrigger.full
              className={cn("hidden w-60 rounded-full ps-2.5", "sm:inline-flex")}
              hideIfDisabled={true}
            />
            <slots.searchTrigger.sm className={cn("p-2", "sm:hidden")} hideIfDisabled={true} />
          </>
        )}
        {slots.themeSwitch && <slots.themeSwitch />}
        <a
          aria-label="GitHub"
          className={buttonVariants({ size: "icon-sm", variant: "ghost" })}
          href={GITHUB_URL}
          rel="noreferrer"
          target="_blank"
        >
          <IconBrandGithub className="size-4.5" />
        </a>
      </div>
    </header>
  );
};
