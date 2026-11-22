import { useLingui } from "@lingui/react/macro";
import { useNavigate } from "@tanstack/react-router";

import { SettingsPage } from "../components";
import { NewProjectForm } from "../widgets";

export const SettingsNewProjectPage = () => {
  const { t } = useLingui();
  const navigate = useNavigate();

  return (
    <SettingsPage
      description={t`A new project with its own DSN.`}
      parent={{ label: t`Projects`, to: "/$organizationSlug/settings/organization/projects" }}
      title={t`New project`}
    >
      <NewProjectForm
        onCreated={(project) =>
          void navigate({
            from: "/$organizationSlug",
            to: "/$organizationSlug/settings/organization/projects/$projectId",
            params: { projectId: project.id },
          })
        }
      />
    </SettingsPage>
  );
};
