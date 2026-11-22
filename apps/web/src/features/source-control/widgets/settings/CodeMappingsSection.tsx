import { Trans, useLingui } from "@lingui/react/macro";
import {
  Button,
  Dialog,
  DialogConfirm,
  type DialogConfirmPayload,
  Empty,
  List,
  Section,
} from "@openperf/deft";
import { IconPlus } from "@tabler/icons-react";
import { useSuspenseQuery } from "@tanstack/react-query";
import { useState } from "react";

import { useOrganizationRole } from "@/features/organizations/hooks";
import { codeMappingFindAllOptions } from "@/libs/api";
import { useOrganization } from "@/providers/organization-provider";

import { useCodeMappingRemove } from "../../hooks";
import type { CodeIntegration, CodeMappingDialogPayload } from "../../types";
import { CodeMappingDialog } from "./CodeMappingDialog";
import { CodeMappingListItem } from "./CodeMappingListItem";

interface CodeMappingsSectionProps {
  integration: CodeIntegration;
}

export const CodeMappingsSection = ({ integration }: CodeMappingsSectionProps) => {
  const { t } = useLingui();
  const role = useOrganizationRole();
  const { projects } = useOrganization();

  const mappings = useSuspenseQuery({
    ...codeMappingFindAllOptions(),
    select: (data) => data.filter((mapping) => mapping.repository.integrationId === integration.id),
  });

  const remove = useCodeMappingRemove();
  const [editHandle] = useState(() => Dialog.createHandle<CodeMappingDialogPayload>());
  const [removeHandle] = useState(() => Dialog.createHandle<DialogConfirmPayload>());

  return (
    <Section.Root>
      <Section.Header>
        <Section.Title>{t`Code mappings`}</Section.Title>
        {role.canManage && (
          <Section.Actions>
            <Dialog.Trigger
              handle={editHandle}
              payload={{ mapping: null }}
              render={<Button.Root size="sm" />}
            >
              <IconPlus />
              <Trans>Add mapping</Trans>
            </Dialog.Trigger>
          </Section.Actions>
        )}
      </Section.Header>
      <List.Root>
        {mappings.data.length === 0 ? (
          <List.Empty>
            <Empty.Title>{t`No code mappings`}</Empty.Title>
            <Empty.Description>
              {t`Add a mapping to link a project's stack traces and releases to this code.`}
            </Empty.Description>
          </List.Empty>
        ) : (
          mappings.data.map((mapping) => (
            <CodeMappingListItem
              canManage={role.canManage}
              edit={editHandle}
              key={mapping.id}
              mapping={mapping}
              projectName={
                projects.find((project) => project.id === mapping.projectId)?.name ??
                mapping.projectId
              }
              remove={{
                handle: removeHandle,
                onConfirm: (id) => remove.mutate(id, { onSuccess: () => removeHandle.close() }),
              }}
            />
          ))
        )}
      </List.Root>
      <CodeMappingDialog handle={editHandle} integrationId={integration.id} />
      <DialogConfirm handle={removeHandle} pending={remove.isPending} />
    </Section.Root>
  );
};
