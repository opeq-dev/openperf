import { Trans, useLingui } from "@lingui/react/macro";

import { DangerZone, DangerZoneItem } from "@/components/danger-zone";
import { useProjectDelete } from "@/features/projects/hooks";
import type { ProjectSummary } from "@/libs/api";

interface ProjectDangerZoneProps {
  project: ProjectSummary;
}

export const ProjectDangerZone = ({ project }: ProjectDangerZoneProps) => {
  const { t } = useLingui();
  const remove = useProjectDelete();

  return (
    <DangerZone>
      <DangerZoneItem
        action={<Trans>Delete</Trans>}
        confirm={
          project.demo
            ? {
                title: t`Delete the demo project?`,
                description: t`Its sample data is deleted. Your other projects stay as they are.`,
                confirmLabel: t`Delete demo`,
              }
            : {
                title: t`Delete ${project.name}?`,
                description: t`The DSN stops accepting telemetry right away. Error groups and release links of this project are deleted. This can't be undone.`,
                expected: project.name,
                confirmLabel: t`Delete project`,
              }
        }
        description={
          project.demo
            ? t`Removes the project with its sample data.`
            : t`Its DSN stops accepting telemetry right away. Stored telemetry is no longer shown and expires when its retention ends.`
        }
        label={t`Delete project`}
        onConfirm={() => remove.mutate(project)}
        pending={remove.isPending}
      />
    </DangerZone>
  );
};
