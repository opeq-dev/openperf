import type { BuildFileUrlParams } from "../../types";

const encodePath = (path: string) => {
  return path
    .split("/")
    .map((segment) => encodeURIComponent(segment))
    .join("/");
};

export const buildGithubFileUrl = (params: BuildFileUrlParams) => {
  const anchor = params.line === null ? "" : `#L${params.line}`;

  return `${params.repositoryUrl}/blob/${encodePath(params.ref)}/${encodePath(params.path)}${anchor}`;
};
