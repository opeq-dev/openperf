import { Trans, useLingui } from "@lingui/react/macro";
import { Dialog, Separator, Standalone } from "@openperf/deft";
import { getRouteApi, useNavigate } from "@tanstack/react-router";
import { useState } from "react";

import { CreateProjectForm } from "@/features/projects/components";
import {
  DemoProjectButton,
  DemoProjectDialog,
  type DemoProjectPayload,
} from "@/features/projects/widgets";
import { SignOutButton } from "@/widgets/sign-out-button";
import { StandaloneLayout } from "@/widgets/standalone-layout";

const route = getRouteApi("/onboarding/project");

export const OnboardingProjectPage = () => {
  const { t } = useLingui();
  const navigate = useNavigate();
  const { organization } = route.useSearch();
  const [demoDialog] = useState(() => Dialog.createHandle<DemoProjectPayload>());

  return (
    <StandaloneLayout corner={<SignOutButton />} steps={{ count: 2, current: 2 }}>
      <Standalone.Heading
        description={t`A project gives you a DSN to point your app at. You can add more later.`}
        title={t`Create your first project`}
      />
      <CreateProjectForm
        onCreated={(project) =>
          void navigate({
            to: "/$organizationSlug/settings/organization/projects/$projectId",
            params: { organizationSlug: organization, projectId: project.id },
          })
        }
        onSkip={() =>
          void navigate({
            to: "/$organizationSlug/logs",
            params: { organizationSlug: organization },
          })
        }
      />
      <Separator.Root>
        <Trans>or</Trans>
      </Separator.Root>
      <div className="flex flex-col gap-2">
        <DemoProjectButton
          className="h-10 w-full"
          dialog={demoDialog}
          organizationSlug={organization}
          variant="field"
        />
        <p className="text-center text-body-sm text-muted">
          <Trans>Three days of sample errors, traces and logs. No app needed.</Trans>
        </p>
      </div>
      <DemoProjectDialog handle={demoDialog} />
    </StandaloneLayout>
  );
};
