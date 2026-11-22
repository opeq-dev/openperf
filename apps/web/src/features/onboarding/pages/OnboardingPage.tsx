import { useLingui } from "@lingui/react/macro";
import { Standalone } from "@openperf/deft";
import { useNavigate, useRouteContext } from "@tanstack/react-router";
import { useState } from "react";

import { CreateOrganizationForm } from "@/features/organizations/components";
import { UserInvitationList } from "@/features/organizations/widgets";
import { SignOutButton } from "@/widgets/sign-out-button";
import { StandaloneLayout } from "@/widgets/standalone-layout";

export const OnboardingPage = () => {
  const { t } = useLingui();
  const navigate = useNavigate();
  const { session } = useRouteContext({ from: "__root__" });
  const [askUserName] = useState(() => !session?.user.name.trim());

  return (
    <StandaloneLayout corner={<SignOutButton />} steps={{ count: 2, current: 1 }}>
      <Standalone.Heading
        description={t`Your projects and team live in an organization.`}
        title={t`Create your organization`}
      />
      <UserInvitationList />
      <CreateOrganizationForm
        askUserName={askUserName}
        onCreated={(created) =>
          void navigate({ to: "/onboarding/project", search: { organization: created.slug } })
        }
      />
    </StandaloneLayout>
  );
};
