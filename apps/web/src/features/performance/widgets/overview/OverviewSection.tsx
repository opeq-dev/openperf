import { Trans } from "@lingui/react/macro";
import { Block, Empty, Skeleton } from "@openperf/deft";
import { Link, type LinkOptions } from "@tanstack/react-router";
import type { ReactNode } from "react";

interface OverviewSectionProps {
  children: ReactNode;
  emptyMessage: ReactNode;
  rows: number | undefined;
  title: string;
  viewAll?: LinkOptions;
}

export const OverviewSection = ({
  children,
  emptyMessage,
  rows,
  title,
  viewAll,
}: OverviewSectionProps) => (
  <Block.Root aria-label={title}>
    <Block.Header>
      <Block.Title className="text-heading-sm">{title}</Block.Title>
      {viewAll && (
        <Block.Actions>
          <Link {...viewAll}>
            <Trans>View all</Trans>
          </Link>
        </Block.Actions>
      )}
    </Block.Header>
    {rows === undefined && <Skeleton.Root className="h-40" />}
    {rows === 0 && (
      <Empty.Root size="sm">
        <Empty.Description>{emptyMessage}</Empty.Description>
      </Empty.Root>
    )}
    {!!rows && children}
  </Block.Root>
);
