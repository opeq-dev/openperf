import { useLingui } from "@lingui/react/macro";
import { Button, Drawer } from "@openperf/deft";
import { IconLayoutSidebarRight } from "@tabler/icons-react";

interface PageLayoutAsideTriggerProps {
  drawer: ReturnType<typeof Drawer.createHandle>;
}

export const PageLayoutAsideTrigger = ({ drawer }: PageLayoutAsideTriggerProps) => {
  const { t } = useLingui();

  return (
    <Drawer.Trigger
      handle={drawer}
      render={
        <Button.Root
          aria-label={t`Show sidebar`}
          className="xl:hidden"
          shape="square"
          size="sm"
          variant="ghost"
        />
      }
    >
      <IconLayoutSidebarRight />
    </Drawer.Trigger>
  );
};
