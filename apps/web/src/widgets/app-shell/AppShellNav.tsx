import type { MessageDescriptor } from "@lingui/core";
import { msg } from "@lingui/core/macro";
import { useLingui } from "@lingui/react/macro";
import { Sidebar } from "@openperf/deft";
import {
  IconAlertCircle,
  IconBrowser,
  IconChevronDown,
  IconChevronRight,
  IconListDetails,
  IconRocket,
  IconRoute,
  IconServer,
  IconVideo,
  type TablerIcon,
} from "@tabler/icons-react";
import { Link, useNavigate } from "@tanstack/react-router";

import { type PerformanceList, performanceSections } from "@/features/performance/constants";
import type { FileRouteTypes } from "@/routeTree.gen";

interface NavigationItem {
  children?: NavigationItem[];
  exact?: boolean;
  icon?: TablerIcon;
  label: MessageDescriptor;
  paths?: string[];
  to: FileRouteTypes["to"];
}

interface NavigationSection {
  items: NavigationItem[];
  label?: MessageDescriptor;
}

const sections = [
  { ...performanceSections.backend, icon: IconServer },
  { ...performanceSections.frontend, icon: IconBrowser },
];

const navigation: NavigationSection[] = [
  {
    items: [
      {
        to: "/$organizationSlug/errors",
        label: msg`Errors`,
        icon: IconAlertCircle,
      },
      { to: "/$organizationSlug/traces", label: msg`Traces`, icon: IconRoute },
      { to: "/$organizationSlug/logs", label: msg`Logs`, icon: IconListDetails },
      { to: "/$organizationSlug/replays", label: msg`Replays`, icon: IconVideo },
    ],
  },
  {
    label: msg`Performance`,
    items: sections.map((section) => ({
      to: section.to,
      label: section.title,
      icon: section.icon,
      children: [
        { to: section.to, label: msg`Overview`, exact: true },
        ...Object.values<PerformanceList>(section.lists).map((list) => ({
          to: list.to,
          label: list.label,
          paths: [list.detail],
        })),
      ],
    })),
  },
  {
    label: msg`Ship`,
    items: [{ to: "/$organizationSlug/releases", label: msg`Releases`, icon: IconRocket }],
  },
];

const isActivePath = (pathname: string, to: string) =>
  pathname === to || pathname.startsWith(`${to}/`);

const isActiveItem = (pathname: string, item: NavigationItem): boolean =>
  (item.exact ? pathname === item.to : isActivePath(pathname, item.to)) ||
  (item.paths?.some((path) => isActivePath(pathname, path)) ?? false) ||
  (item.children?.some((child) => isActiveItem(pathname, child)) ?? false);

interface AppShellNavItemProps {
  item: NavigationItem;
  level: 0 | 1;
  pathname: string;
}

const AppShellNavItem = ({ item, level, pathname }: AppShellNavItemProps) => {
  const { i18n } = useLingui();
  const navigate = useNavigate();
  const active = isActiveItem(pathname, item);
  const expanded = active && item.children !== undefined;
  const Chevron = expanded ? IconChevronDown : IconChevronRight;

  return (
    <>
      <Sidebar.Item
        active={active && !expanded}
        icon={item.icon}
        level={level}
        parent={expanded}
        render={
          expanded ? (
            <button
              aria-label={i18n._(item.label)}
              onClick={() => void navigate({ from: "/$organizationSlug", to: item.to })}
              type="button"
            />
          ) : (
            <Link
              activeOptions={{ exact: true, includeSearch: false }}
              from="/$organizationSlug"
              to={item.to}
            />
          )
        }
        trailing={item.children ? <Chevron className="size-3.5" /> : undefined}
      >
        {i18n._(item.label)}
      </Sidebar.Item>
      {expanded &&
        item.children?.map((child) => (
          <AppShellNavItem item={child} key={child.to} level={1} pathname={pathname} />
        ))}
    </>
  );
};

interface AppShellNavProps {
  pathname: string;
}

export const AppShellNav = ({ pathname }: AppShellNavProps) => {
  const { i18n } = useLingui();

  return navigation.map((section) => (
    <Sidebar.Section key={section.items[0]?.to}>
      {section.label && <Sidebar.Caption>{i18n._(section.label)}</Sidebar.Caption>}
      {section.items.map((item) => (
        <AppShellNavItem item={item} key={item.to} level={0} pathname={pathname} />
      ))}
    </Sidebar.Section>
  ));
};
