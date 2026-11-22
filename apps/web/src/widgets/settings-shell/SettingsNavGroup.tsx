import type { MessageDescriptor } from "@lingui/core";
import { useLingui } from "@lingui/react/macro";
import { Sidebar } from "@openperf/deft";
import type { Icon } from "@tabler/icons-react";
import { Link } from "@tanstack/react-router";
import type { ReactNode } from "react";

import type { FileRouteTypes } from "@/routeTree.gen";

interface SettingsNavGroupProps {
  items: readonly SettingsNavItem[];
  label: ReactNode;
  pathname: string;
}

interface SettingsNavItem {
  icon: Icon;
  label: MessageDescriptor;
  matchChildren?: boolean;
  to: FileRouteTypes["to"];
}

export const SettingsNavGroup = ({ label, items, pathname }: SettingsNavGroupProps) => {
  const { i18n } = useLingui();

  return (
    <Sidebar.Section>
      <Sidebar.Caption className="truncate">{label}</Sidebar.Caption>
      {items.map((item) => (
        <Sidebar.Item
          active={
            pathname.replace(/\/$/u, "") === item.to ||
            (item.matchChildren === true && pathname.startsWith(`${item.to}/`))
          }
          icon={item.icon}
          key={item.to}
          render={<Link activeOptions={{ exact: true, includeSearch: false }} to={item.to} />}
        >
          {i18n._(item.label)}
        </Sidebar.Item>
      ))}
    </Sidebar.Section>
  );
};
