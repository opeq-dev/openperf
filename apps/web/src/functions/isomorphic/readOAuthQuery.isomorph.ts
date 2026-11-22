import { createIsomorphicFn } from "@tanstack/react-start";
import { getRequestUrl } from "@tanstack/react-start/server";

export const readOAuthQuery = createIsomorphicFn()
  .server(() => getRequestUrl().search.slice(1))
  .client(() => window.location.search.slice(1));
