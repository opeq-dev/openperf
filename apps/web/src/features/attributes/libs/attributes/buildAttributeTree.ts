import { fork, sum } from "radashi";

import type { AttributeTreeNode } from "./types";

interface AttributeTrie {
  children: Map<string, AttributeTrie>;
  value?: string;
}

const groupOrder = [
  "user",
  "http",
  "url",
  "browser",
  "os",
  "device",
  "culture",
  "network",
  "openperf",
  "service",
  "deployment",
  "runtime",
  "cloud",
  "k8s",
  "host",
  "telemetry",
];

const countLeaves = (trie: AttributeTrie): number =>
  (trie.value === undefined ? 0 : 1) + sum([...trie.children.values()], countLeaves);

const compareLabels = (left: AttributeTreeNode, right: AttributeTreeNode) =>
  left.label.localeCompare(right.label);

interface ToTreeNodeParams {
  key: string;
  label: string;
  trie: AttributeTrie;
}

const toTreeNode = ({ key, label, trie }: ToTreeNodeParams): AttributeTreeNode => {
  const [only] = trie.children;

  if (trie.value === undefined && only && countLeaves(trie) === 1) {
    const [segment, child] = only;
    return toTreeNode({ key: `${key}.${segment}`, label: `${label}.${segment}`, trie: child });
  }

  if (trie.children.size === 0) {
    return { key, label, value: trie.value, children: [] };
  }

  return {
    key,
    label,
    children: [
      ...(trie.value === undefined ? [] : [{ key, label, value: trie.value, children: [] }]),
      ...[...trie.children]
        .map(([segment, child]) =>
          toTreeNode({ key: `${key}.${segment}`, label: segment, trie: child }),
        )
        .toSorted(compareLabels),
    ],
  };
};

const getGroupRank = (node: AttributeTreeNode) => {
  const index = groupOrder.indexOf(node.key);
  return index === -1 ? groupOrder.length : index;
};

export const buildAttributeTree = (attributes: Record<string, string>): AttributeTreeNode[] => {
  const root: AttributeTrie = { children: new Map() };
  const [nested, whole] = fork(Object.entries(attributes), ([key]) => !key.split(".").includes(""));

  nested.forEach(([key, value]) => {
    const trie = key.split(".").reduce<AttributeTrie>((parent, segment) => {
      const child = parent.children.get(segment) ?? { children: new Map() };
      parent.children.set(segment, child);
      return child;
    }, root);
    trie.value = value;
  });

  const [groups, leaves] = fork(
    [...root.children].map(([segment, trie]) => toTreeNode({ key: segment, label: segment, trie })),
    (node) => node.children.length > 0,
  );

  return [
    ...groups.toSorted(
      (left, right) => getGroupRank(left) - getGroupRank(right) || compareLabels(left, right),
    ),
    ...[
      ...leaves,
      ...whole.map(([key, value]) => ({ key, label: key, value, children: [] })),
    ].toSorted(compareLabels),
  ];
};
