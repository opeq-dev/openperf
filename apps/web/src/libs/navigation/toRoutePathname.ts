export const toRoutePathname = (pathname: string) =>
  pathname.replace(/^\/[^/]+/u, () => "/$organizationSlug");
