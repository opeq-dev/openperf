import type { BaseLayoutProps } from "fumadocs-ui/layouts/shared";

import { Logo } from "@/components/logo";
import { APP_NAME, GITHUB_URL } from "@/constants";

export const getBaseLayoutOptions = (): BaseLayoutProps => {
  return {
    nav: {
      title: (
        <>
          <Logo className="size-5 text-fd-primary" />
          <span className="text-base font-bold">{APP_NAME}</span>
        </>
      ),
    },
    githubUrl: GITHUB_URL,
  };
};
