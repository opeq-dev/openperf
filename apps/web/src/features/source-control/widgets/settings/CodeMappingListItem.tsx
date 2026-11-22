import { Trans, useLingui } from "@lingui/react/macro";
import {
  Button,
  Dialog,
  type DialogConfirmPayload,
  type DialogHandle,
  List,
  Menu,
} from "@openperf/deft";
import { IconDots, IconPencil, IconTrash } from "@tabler/icons-react";

import type { CodeMapping } from "@/libs/api";

import type { CodeMappingDialogPayload } from "../../types";

interface CodeMappingListItemProps {
  canManage: boolean;
  edit: DialogHandle<CodeMappingDialogPayload>;
  mapping: CodeMapping;
  projectName: string;
  remove: { handle: DialogHandle<DialogConfirmPayload>; onConfirm: (id: string) => void };
}

export const CodeMappingListItem = ({
  mapping,
  projectName,
  canManage,
  edit,
  remove,
}: CodeMappingListItemProps) => {
  const { t } = useLingui();
  const source = [mapping.repository.name, mapping.sourceRoot].filter(Boolean).join("/");

  return (
    <List.Item>
      <List.Header>
        <List.Label>{projectName}</List.Label>
        <List.Description>
          {mapping.stackRoot || t`Any path`} → {source}
        </List.Description>
      </List.Header>
      {canManage && (
        <List.Actions>
          <Menu.Root modal={false}>
            <Menu.Trigger
              render={
                <Button.Root
                  aria-label={t`Mapping actions`}
                  shape="square"
                  size="sm"
                  variant="ghost"
                />
              }
            >
              <IconDots />
            </Menu.Trigger>
            <Menu.Content align="end">
              <Menu.Item
                render={<Dialog.Trigger handle={edit} nativeButton={false} payload={{ mapping }} />}
              >
                <IconPencil />
                <Trans>Edit</Trans>
              </Menu.Item>
              <Menu.Separator />
              <Menu.Item
                render={
                  <Dialog.Trigger
                    handle={remove.handle}
                    nativeButton={false}
                    payload={{
                      title: t`Remove the mapping of ${projectName}?`,
                      description: t`Stack frames under this root stop linking to the repository.`,
                      confirmLabel: t`Remove`,
                      confirmVariant: "danger",
                      onConfirm: () => remove.onConfirm(mapping.id),
                    }}
                  />
                }
                tone="danger"
              >
                <IconTrash />
                <Trans>Remove</Trans>
              </Menu.Item>
            </Menu.Content>
          </Menu.Root>
        </List.Actions>
      )}
    </List.Item>
  );
};
