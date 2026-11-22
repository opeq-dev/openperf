interface ToSourceMapFileParams {
  filename: string;
  urlPrefix: string;
}

export const toSourceMapFile = (params: ToSourceMapFileParams) => {
  const segments = params.filename
    .split("/")
    .filter((segment) => segment !== "" && segment !== ".");

  const path = segments.join("/");

  if (!path.endsWith(".map") || path === ".map" || segments.includes("..")) {
    return null;
  }

  const prefix = params.urlPrefix.endsWith("/") ? params.urlPrefix : `${params.urlPrefix}/`;
  return `${prefix}${path.slice(0, -".map".length)}`;
};
