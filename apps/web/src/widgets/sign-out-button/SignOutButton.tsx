import { Trans, useLingui } from "@lingui/react/macro";
import { Button, Tooltip } from "@openperf/deft";
import { IconLogout } from "@tabler/icons-react";
import { useRouteContext } from "@tanstack/react-router";

import { useAuth } from "@/providers/auth-provider";

export const SignOutButton = () => {
  const { t } = useLingui();
  const { signOut, isSigningOut } = useAuth();
  const { session } = useRouteContext({ from: "__root__" });

  return (
    <Tooltip.Root>
      <Tooltip.Trigger
        render={
          <Button.Root
            disabled={isSigningOut}
            onClick={() => void signOut()}
            size="sm"
            variant="ghost"
          />
        }
      >
        <IconLogout />
        <Trans>Sign out</Trans>
      </Tooltip.Trigger>
      <Tooltip.Content side="bottom">
        {t`Signed in as ${session?.user.email ?? ""}`}
      </Tooltip.Content>
    </Tooltip.Root>
  );
};
