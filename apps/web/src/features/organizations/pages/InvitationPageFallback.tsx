import { Trans, useLingui } from "@lingui/react/macro";
import { Button, Standalone } from "@openperf/deft";
import { Link, useRouteContext, useRouter } from "@tanstack/react-router";

import { useAuth } from "@/providers/auth-provider";
import { StandaloneLayout } from "@/widgets/standalone-layout";

interface InvitationPageFallbackProps {
  code: string;
}

export const InvitationPageFallback = ({ code }: InvitationPageFallbackProps) => {
  const { t } = useLingui();
  const router = useRouter();
  const { signOut, isSigningOut } = useAuth();
  const { session } = useRouteContext({ from: "__root__" });
  const headings: Record<string, { description: string; title: string }> = {
    YOU_ARE_NOT_THE_RECIPIENT_OF_THE_INVITATION: {
      description: t`You're signed in as ${session?.user.email ?? ""}. Sign in with the email the invitation was sent to.`,
      title: t`This invitation is for another email`,
    },
    INVITATION_NOT_FOUND: {
      description: t`Invitations expire after 48 hours and work only for the email they were sent to. Ask for a new one.`,
      title: t`This invitation can't be opened`,
    },
  };
  const heading = headings[code];

  return (
    <StandaloneLayout>
      <Standalone.Heading
        description={heading?.description ?? t`Check your connection and try again.`}
        title={heading?.title ?? t`Couldn't load the invitation`}
      />
      <div className="flex flex-wrap justify-end gap-2">
        {heading ? (
          <Button.Root
            disabled={isSigningOut}
            loading={isSigningOut}
            onClick={() => void signOut()}
            variant="ghost"
          >
            <Trans>Sign in with another email</Trans>
          </Button.Root>
        ) : (
          <Button.Root onClick={() => void router.invalidate()} variant="ghost">
            <Trans>Try again</Trans>
          </Button.Root>
        )}
        <Button.Root render={<Link to="/" />} variant="primary">
          <Trans>Go to OpenPerf</Trans>
        </Button.Root>
      </div>
    </StandaloneLayout>
  );
};
