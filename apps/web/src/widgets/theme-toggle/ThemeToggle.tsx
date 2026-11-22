import { msg } from "@lingui/core/macro";
import { useLingui } from "@lingui/react/macro";
import { Button, Tooltip } from "@openperf/deft";
import { IconDeviceDesktop, IconMoon, IconSun } from "@tabler/icons-react";

import { usePreferences } from "@/providers/preferences-provider";

const next = { light: "dark", dark: "system", system: "light" } as const;
const icons = { dark: IconMoon, light: IconSun, system: IconDeviceDesktop } as const;
const labels = {
  dark: msg`Dark theme`,
  light: msg`Light theme`,
  system: msg`System theme`,
} as const;

export const ThemeToggle = () => {
  const { i18n } = useLingui();
  const { preferences, updatePreferences } = usePreferences();
  const Icon = icons[preferences.theme];

  return (
    <Tooltip.Root>
      <Tooltip.Trigger
        render={
          <Button.Root
            aria-label={i18n._(labels[preferences.theme])}
            onClick={() => updatePreferences({ theme: next[preferences.theme] })}
            shape="square"
            size="sm"
            variant="ghost"
          />
        }
      >
        <Icon />
      </Tooltip.Trigger>
      <Tooltip.Content side="bottom">{i18n._(labels[preferences.theme])}</Tooltip.Content>
    </Tooltip.Root>
  );
};
