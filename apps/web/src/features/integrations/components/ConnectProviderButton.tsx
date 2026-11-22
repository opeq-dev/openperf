import { Trans } from "@lingui/react/macro";
import { Button, type ButtonProps } from "@openperf/deft";

import type { IntegrationProvider } from "@/libs/api";

import { useIntegrationConnect } from "../hooks";

interface ConnectProviderButtonProps extends Pick<ButtonProps, "variant"> {
  provider: IntegrationProvider;
}

export const ConnectProviderButton = ({ provider, variant }: ConnectProviderButtonProps) => {
  const connect = useIntegrationConnect();

  return (
    <Button.Root
      loading={connect.isPending}
      onClick={() =>
        connect.mutate(provider, { onSuccess: (data) => window.location.assign(data.url) })
      }
      size="sm"
      variant={variant}
    >
      <Trans>Connect</Trans>
    </Button.Root>
  );
};
