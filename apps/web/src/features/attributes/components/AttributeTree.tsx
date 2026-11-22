import type { HTMLAttributes } from "react";

import { cn } from "@/libs/tailwind";

import { type AttributeTreeNode, buildAttributeTree } from "../libs";

interface AttributeTreeItemProps {
  node: AttributeTreeNode;
}

const AttributeTreeItem = ({ node }: AttributeTreeItemProps) =>
  node.children.length > 0 ? (
    <div className="break-inside-avoid pb-1">
      <dt className="truncate text-subtle" title={node.key}>
        {node.label}
      </dt>
      <dd>
        <dl className="pl-2">
          {node.children.map((child) => (
            <AttributeTreeItem key={child.key} node={child} />
          ))}
        </dl>
      </dd>
    </div>
  ) : (
    <div
      className={cn(
        "grid break-inside-avoid gap-2.5",
        "grid-cols-[minmax(4rem,38%)_minmax(0,1fr)]",
      )}
    >
      <dt className="truncate text-muted" title={node.key}>
        {node.label}
      </dt>
      <dd className="min-w-0 wrap-anywhere">{node.value}</dd>
    </div>
  );

interface AttributeTreeProps extends HTMLAttributes<HTMLDListElement> {
  attributes: Record<string, string>;
}

export const AttributeTree = ({ attributes, className, ...props }: AttributeTreeProps) => (
  <dl
    {...props}
    className={cn(
      "columns-2 gap-x-8 font-mono text-body-sm leading-4.5",
      "max-md:columns-1",
      className,
    )}
  >
    {buildAttributeTree(attributes).map((node) => (
      <AttributeTreeItem key={node.key} node={node} />
    ))}
  </dl>
);
