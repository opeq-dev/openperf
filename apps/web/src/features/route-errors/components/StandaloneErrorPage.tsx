import { Trans, useLingui } from "@lingui/react/macro";
import { Button, Standalone } from "@openperf/deft";
import { IconArrowLeft, IconRefresh } from "@tabler/icons-react";
import { Link } from "@tanstack/react-router";

import { CopyButton } from "@/components/copy-value";
import { StandaloneLayout } from "@/widgets/standalone-layout";

interface StandaloneErrorPageProps {
  code: string;
  description: string;
  onRetry?: () => void;
  requestId?: string;
  title: string;
}

export const StandaloneErrorPage = ({
  code,
  description,
  onRetry,
  requestId,
  title,
}: StandaloneErrorPageProps) => {
  const { t } = useLingui();

  return (
    <StandaloneLayout>
      <Standalone.Heading code={code} description={description} title={title} />
      {requestId && (
        <div className="flex min-h-9 items-center gap-3 rounded-lg bg-default py-1 pr-1.5 pl-3">
          <span className="shrink-0 text-muted">{t`Request ID`}</span>
          <span className="min-w-0 flex-1 truncate font-mono text-code text-secondary">
            {requestId}
          </span>
          <CopyButton value={requestId} />
        </div>
      )}
      <div className="flex flex-wrap justify-end gap-2">
        <Button.Root onClick={() => window.history.back()} variant="ghost">
          <IconArrowLeft />
          <Trans>Go back</Trans>
        </Button.Root>
        <Button.Root render={<Link to="/" />} variant={onRetry ? "ghost" : "primary"}>
          <Trans>Go to OpenPerf</Trans>
        </Button.Root>
        {onRetry && (
          <Button.Root onClick={onRetry} variant="primary">
            <IconRefresh />
            <Trans>Try again</Trans>
          </Button.Root>
        )}
      </div>
    </StandaloneLayout>
  );
};
