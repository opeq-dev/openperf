import { msg } from "@lingui/core/macro";
import { Trans, useLingui } from "@lingui/react/macro";
import { Button, Code, Dialog, Tabs } from "@openperf/deft";
import { IconPlug } from "@tabler/icons-react";
import { useState } from "react";

import { CopyButton } from "@/components/copy-value";

const clients = [
  {
    id: "claude",
    name: "Claude",
    language: "bash",
    toSnippet: (url: string) =>
      `claude mcp add --transport http openperf \\\n  ${url}\nclaude mcp login openperf`,
    hint: msg`In Claude.ai, add the server URL under Settings → Connectors instead.`,
  },
  {
    id: "codex",
    name: "Codex",
    language: "bash",
    toSnippet: (url: string) =>
      `codex mcp add openperf --url \\\n  ${url}\ncodex mcp login openperf`,
    hint: msg`Run both commands in a terminal.`,
  },
  {
    id: "opencode",
    name: "OpenCode",
    language: "json",
    toSnippet: (url: string) =>
      JSON.stringify(
        {
          $schema: "https://opencode.ai/config.json",
          mcp: { openperf: { type: "remote", url } },
        },
        null,
        2,
      ),
    hint: msg`Add it to opencode.json, then run opencode mcp auth openperf to sign in.`,
  },
] as const;

type ClientId = (typeof clients)[number]["id"];

interface McpConnectDialogProps {
  url: string;
}

export const McpConnectDialog = ({ url }: McpConnectDialogProps) => {
  const { i18n, t } = useLingui();
  const [handle] = useState(() => Dialog.createHandle());
  const [clientId, setClientId] = useState<ClientId>("claude");

  return (
    <>
      <Dialog.Trigger handle={handle} render={<Button.Root size="sm" variant="ghost" />}>
        <IconPlug />
        <Trans>Show instructions</Trans>
      </Dialog.Trigger>
      <Dialog.Root handle={handle}>
        <Dialog.Content>
          <Dialog.Header>
            <Dialog.Title>
              <Trans>Connect an assistant</Trans>
            </Dialog.Title>
            <Dialog.Description>
              <Trans>
                The assistant opens the browser to sign in to OpenPerf and choose an organization.
              </Trans>
            </Dialog.Description>
          </Dialog.Header>
          <Dialog.Body>
            <Tabs.Root onValueChange={(value: ClientId) => setClientId(value)} value={clientId}>
              <div className="flex items-center justify-between gap-2">
                <Tabs.List aria-label={t`Assistant`}>
                  {clients.map((client) => (
                    <Tabs.Tab key={client.id} value={client.id}>
                      {client.name}
                    </Tabs.Tab>
                  ))}
                </Tabs.List>
                <CopyButton
                  value={(clients.find((client) => client.id === clientId) ?? clients[0]).toSnippet(
                    url,
                  )}
                />
              </div>
              {clients.map((client) => (
                <Tabs.Panel className="flex flex-col gap-3" key={client.id} value={client.id}>
                  <Code.Root
                    code={client.toSnippet(url)}
                    language={client.language}
                    lineNumbers={false}
                  />
                  <p className="text-body-md text-muted">{i18n._(client.hint)}</p>
                </Tabs.Panel>
              ))}
            </Tabs.Root>
          </Dialog.Body>
          <Dialog.Footer>
            <Dialog.Close render={<Button.Root variant="primary" />}>
              <Trans>Done</Trans>
            </Dialog.Close>
          </Dialog.Footer>
        </Dialog.Content>
      </Dialog.Root>
    </>
  );
};
