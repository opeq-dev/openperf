import { msg } from "@lingui/core/macro";
import { Trans, useLingui } from "@lingui/react/macro";
import { Avatar, Button, Dialog, type DialogHandle, List } from "@openperf/deft";
import {
  IconAlertCircle,
  IconListDetails,
  IconRocket,
  IconRoute,
  IconSeedling,
} from "@tabler/icons-react";
import { useQuery } from "@tanstack/react-query";
import { useNavigate } from "@tanstack/react-router";
import { useEffect } from "react";

import { projectFindAllOptions } from "@/libs/api";

import { useDemoProjectCreate } from "../../hooks";
import type { DemoProjectPayload } from "./types";

const contents = [
  {
    icon: IconAlertCircle,
    label: msg`Errors`,
    description: msg`Grouped with stack traces, some resolved, ignored and regressed`,
  },
  {
    icon: IconRoute,
    label: msg`Traces`,
    description: msg`Server requests and page loads with web vitals`,
  },
  {
    icon: IconListDetails,
    label: msg`Logs`,
    description: msg`Request and worker logs linked to their spans`,
  },
  {
    icon: IconRocket,
    label: msg`Releases`,
    description: msg`Daily deploys to staging and production`,
  },
] as const;

interface DemoProjectBodyProps {
  handle: DialogHandle<DemoProjectPayload>;
  payload: DemoProjectPayload;
}

const DemoProjectBody = ({ handle, payload }: DemoProjectBodyProps) => {
  const { i18n } = useLingui();
  const navigate = useNavigate();
  const create = useDemoProjectCreate();
  const projects = useQuery({
    ...projectFindAllOptions(),
    enabled: create.isSuccess,
    refetchInterval: (query) =>
      query.state.data?.some((project) => project.demo === "seeding") ? 2000 : false,
  });
  const states = projects.data?.flatMap((project) => project.demo ?? []) ?? [];
  const demo = (["failed", "seeding", "ready"] as const).find((state) => states.includes(state));

  useEffect(() => {
    if (demo === "ready") {
      handle.close();
      void navigate({
        to: "/$organizationSlug",
        params: { organizationSlug: payload.organizationSlug },
      });
    }
  }, [demo, handle, navigate, payload.organizationSlug]);

  if (demo === "failed") {
    return (
      <>
        <Dialog.Header>
          <Dialog.Title>
            <Trans>Couldn't prepare the demo projects</Trans>
          </Dialog.Title>
          <Dialog.Description>
            <Trans>
              Sample data could not be generated. Delete the demo projects under Settings → Projects
              and try again later.
            </Trans>
          </Dialog.Description>
        </Dialog.Header>
        <Dialog.Footer>
          <Dialog.Close render={<Button.Root />}>
            <Trans>Close</Trans>
          </Dialog.Close>
        </Dialog.Footer>
      </>
    );
  }

  const working = create.isPending || create.isSuccess;

  return (
    <>
      <Dialog.Header className="gap-3">
        <Avatar.Root shape="square" size="xl" tone="violet">
          <IconSeedling />
        </Avatar.Root>
        <div className="flex flex-col gap-1">
          <Dialog.Title>
            <Trans>Create demo projects</Trans>
          </Dialog.Title>
          <Dialog.Description>
            {working ? (
              <Trans>
                Generating the sample data. This usually takes less than half a minute; the demo
                opens when it's ready.
              </Trans>
            ) : (
              <Trans>
                Three days of telemetry from a demo shop, one project per service, to look around
                before you connect your app.
              </Trans>
            )}
          </Dialog.Description>
        </div>
      </Dialog.Header>
      <Dialog.Body>
        <List.Root>
          {contents.map((item) => (
            <List.Item key={item.label.id}>
              <List.Icon variant="tile">
                <item.icon />
              </List.Icon>
              <List.Header>
                <List.Label>{i18n._(item.label)}</List.Label>
                <List.Description>{i18n._(item.description)}</List.Description>
              </List.Header>
            </List.Item>
          ))}
        </List.Root>
        <p className="text-body-sm text-muted">
          <Trans>
            They have no DSN and no alert rules. Delete them any time in their settings.
          </Trans>
        </p>
      </Dialog.Body>
      <Dialog.Footer>
        <Dialog.Close render={<Button.Root />}>
          {working ? <Trans>Close</Trans> : <Trans>Cancel</Trans>}
        </Dialog.Close>
        <Button.Root loading={working} onClick={() => create.mutate()} variant="primary">
          <Trans>Create</Trans>
        </Button.Root>
      </Dialog.Footer>
    </>
  );
};

interface DemoProjectDialogProps {
  handle: DialogHandle<DemoProjectPayload>;
}

export const DemoProjectDialog = ({ handle }: DemoProjectDialogProps) => (
  <Dialog.Root handle={handle}>
    {({ payload }) =>
      payload ? (
        <Dialog.Content showClose={false}>
          <DemoProjectBody handle={handle} payload={payload} />
        </Dialog.Content>
      ) : null
    }
  </Dialog.Root>
);
