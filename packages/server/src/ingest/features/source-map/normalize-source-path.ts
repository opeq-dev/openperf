const BUNDLER_PREFIX = /^(?:webpack|rollup|vite):\/\/[^/]*\//u;

export const normalizeSourcePath = (source: string) =>
  source
    .replace(BUNDLER_PREFIX, "")
    .replace(/^file:\/\//u, "")
    .split("/")
    .reduce<string[]>((path, segment) => {
      if (segment === "" || segment === ".") {
        return path;
      }

      if (segment === "..") {
        path.pop();
        return path;
      }

      path.push(segment);
      return path;
    }, [])
    .join("/");
