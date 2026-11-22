import { useLingui } from "@lingui/react/macro";
import { Button, Empty, Shell } from "@openperf/deft";
import { IconArrowLeft } from "@tabler/icons-react";
import { Link, type LinkOptions } from "@tanstack/react-router";
import type { ReactNode } from "react";

import { getErrorMessage, isNotFound } from "@/libs/api";

interface PageFallbackProps {
  back: { label: ReactNode; link: LinkOptions };
  error: unknown;
  failedTitle: string;
  missing?: boolean;
  notFound: { description: string; title: string };
}

export const PageFallback = ({
  back,
  error,
  failedTitle,
  missing = false,
  notFound,
}: PageFallbackProps) => {
  const { i18n } = useLingui();

  const fallback =
    missing || isNotFound(error)
      ? notFound
      : { title: failedTitle, description: getErrorMessage(error, i18n) };

  return (
    <>
      <Shell.Bar />
      <Empty.Root className="flex-1">
        <Empty.Title>{fallback.title}</Empty.Title>
        <Empty.Description>{fallback.description}</Empty.Description>
        <Empty.Actions>
          <Button.Root render={<Link {...back.link} />} size="sm" variant="ghost">
            <IconArrowLeft />
            {back.label}
          </Button.Root>
        </Empty.Actions>
      </Empty.Root>
    </>
  );
};
