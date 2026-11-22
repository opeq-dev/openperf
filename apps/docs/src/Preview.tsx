import { setupI18n } from "@lingui/core";
import { I18nProvider } from "@lingui/react";
import type { ReactNode } from "react";

import { messages } from "./locales/en";

interface PreviewProps {
  block?: boolean;
  children: ReactNode;
  overlay?: boolean;
  stack?: boolean;
}

const i18n = setupI18n({ locale: "en", messages: { en: messages } });

const getLayoutClassName = ({ block, overlay, stack }: Omit<PreviewProps, "children">) => {
  if (block) {
    return "flex flex-col gap-4 px-8 py-4";
  }

  if (overlay) {
    return "flex min-h-124 flex-wrap items-center justify-center gap-2 p-6";
  }

  return stack
    ? "mx-auto flex max-w-80 flex-col gap-4 p-6"
    : "flex flex-wrap items-center justify-center gap-2 p-6";
};

export const Preview = ({
  block = false,
  children,
  overlay = false,
  stack = false,
}: PreviewProps) => (
  <I18nProvider i18n={i18n}>
    <div className="w-full bg-default font-sans text-body-md text-default">
      <div className={getLayoutClassName({ block, overlay, stack })}>{children}</div>
    </div>
  </I18nProvider>
);
