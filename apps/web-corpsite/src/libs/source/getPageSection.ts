import { findPath } from "fumadocs-core/page-tree";

import { source } from "./source";

export const getPageSection = (url: string) => {
  const folder = findPath(source.getPageTree().children, (node) => {
    return node.type === "page" && node.url === url;
  })
    ?.filter((node) => node.type === "folder")
    .findLast(({ index }) => index?.url !== url);
  const section =
    folder?.children
      .slice(
        0,
        Math.max(
          0,
          folder.children.findIndex((node) => {
            return node.type === "page"
              ? node.url === url
              : node.type === "folder" && node.index?.url === url;
          }),
        ),
      )
      .findLast((node) => node.type === "separator")?.name ?? folder?.name;

  return typeof section === "string" ? section : undefined;
};
