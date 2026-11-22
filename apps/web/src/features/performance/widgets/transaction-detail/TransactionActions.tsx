import { Trans } from "@lingui/react/macro";
import { Menu } from "@openperf/deft";
import { IconBell } from "@tabler/icons-react";
import { Link } from "@tanstack/react-router";

export const TransactionActions = () => (
  <>
    <Menu.Separator />
    <Menu.Item
      render={
        <Link from="/$organizationSlug" to="/$organizationSlug/settings/organization/alerts/new" />
      }
    >
      <IconBell />
      <Trans>Create alert</Trans>
    </Menu.Item>
  </>
);
