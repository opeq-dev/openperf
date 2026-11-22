import { Trans, useLingui } from "@lingui/react/macro";
import { Dialog, type DialogHandle } from "@openperf/deft";
import { useAppHotkeyList } from "@tanstack/react-hotkeys";

import { HotkeyKbd } from "@/components/hotkey";
import { useAppHotkey } from "@/hooks";
import { hotkeyGroups, hotkeyLabels } from "@/libs/hotkeys";
import { cn } from "@/libs/tailwind";

interface HotkeysDialogProps {
  handle: DialogHandle;
}

export const HotkeysDialog = ({ handle }: HotkeysDialogProps) => {
  const { i18n } = useLingui();

  useAppHotkey({ id: "general.help", onTrigger: () => handle.open(null) });

  const active = new Set(
    useAppHotkeyList()
      .filter((item) => item.status === "active")
      .map((item) => item.appHotkey.id),
  );

  return (
    <Dialog.Root handle={handle}>
      <Dialog.Content size="sm">
        <Dialog.Header>
          <Dialog.Title>
            <Trans>Keyboard shortcuts</Trans>
          </Dialog.Title>
          <Dialog.Description>
            <Trans>Shortcuts available on this page are highlighted.</Trans>
          </Dialog.Description>
        </Dialog.Header>
        <Dialog.Body className="flex flex-col gap-4">
          {hotkeyGroups.map((group) => (
            <section className="flex flex-col gap-1" key={group.ids[0]}>
              <h3 className="text-body-sm font-medium text-muted">{i18n._(group.label)}</h3>
              <ul className="flex flex-col">
                {group.ids.map((id) => (
                  <li
                    className={cn(
                      "flex h-8 items-center justify-between gap-4",
                      active.has(id) ? "text-default" : "text-muted",
                    )}
                    key={id}
                  >
                    {i18n._(hotkeyLabels[id])}
                    <HotkeyKbd id={id} />
                  </li>
                ))}
              </ul>
            </section>
          ))}
        </Dialog.Body>
      </Dialog.Content>
    </Dialog.Root>
  );
};
