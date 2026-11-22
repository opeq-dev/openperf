import { Trans, useLingui } from "@lingui/react/macro";
import { Button, Standalone } from "@openperf/deft";
import { IconArrowLeft } from "@tabler/icons-react";
import { Link } from "@tanstack/react-router";

import { StandaloneLayout } from "@/widgets/standalone-layout";

import { CreateOrganizationForm } from "../components";

export const NewOrganizationPage = () => {
  const { t } = useLingui();

  return (
    <StandaloneLayout
      above={
        <div>
          <Button.Root render={<Link to="/" />} size="sm" variant="ghost">
            <IconArrowLeft />
            <Trans>Back to app</Trans>
          </Button.Root>
        </div>
      }
    >
      <Standalone.Heading
        description={t`A new organization starts empty and becomes the active one.`}
        title={t`Create organization`}
      />
      <CreateOrganizationForm
        onCreated={(organization) =>
          window.location.replace(`/${organization.slug}/settings/organization/projects/new`)
        }
      />
    </StandaloneLayout>
  );
};
