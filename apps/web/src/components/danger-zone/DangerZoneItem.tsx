import {
  Button,
  Dialog,
  DialogConfirm,
  type DialogConfirmContent,
  type DialogConfirmPayload,
  List,
} from "@openperf/deft";
import { type ReactNode, useState } from "react";

interface DangerZoneItemProps {
  action: ReactNode;
  confirm: DialogConfirmContent;
  description: ReactNode;
  label: ReactNode;
  onConfirm: (close: () => void) => void;
  pending?: boolean;
}

export const DangerZoneItem = ({
  label,
  description,
  action,
  confirm,
  onConfirm,
  pending = false,
}: DangerZoneItemProps) => {
  const [handle] = useState(() => Dialog.createHandle<DialogConfirmPayload>());

  return (
    <>
      <List.Item>
        <List.Header>
          <List.Label>{label}</List.Label>
          <List.Description>{description}</List.Description>
        </List.Header>
        <List.Actions>
          <Dialog.Trigger
            handle={handle}
            payload={{
              ...confirm,
              confirmVariant: "danger",
              onConfirm: () => onConfirm(() => handle.close()),
            }}
            render={<Button.Root size="sm" variant="danger" />}
          >
            {action}
          </Dialog.Trigger>
        </List.Actions>
      </List.Item>
      <DialogConfirm handle={handle} pending={pending} />
    </>
  );
};
