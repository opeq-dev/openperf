import { Trans } from "@lingui/react/macro";
import { Button, type ButtonProps, Dialog, type DialogHandle } from "@openperf/deft";
import { IconSeedling } from "@tabler/icons-react";

import type { DemoProjectPayload } from "./types";

interface DemoProjectButtonProps extends Pick<ButtonProps, "className" | "size" | "variant"> {
  dialog: DialogHandle<DemoProjectPayload>;
  organizationSlug: string;
}

export const DemoProjectButton = ({
  dialog,
  organizationSlug,
  ...props
}: DemoProjectButtonProps) => (
  <Dialog.Trigger
    handle={dialog}
    payload={{ organizationSlug }}
    render={<Button.Root {...props} />}
  >
    <IconSeedling />
    <Trans>Create demo</Trans>
  </Dialog.Trigger>
);
