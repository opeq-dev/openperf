export const isAppHref = (href: unknown, organizationSlug: string): href is string =>
  typeof href === "string" &&
  href.startsWith(`/${organizationSlug}`) &&
  /^(?:\/(?:logs|traces|errors|releases|performance)(?:[/?#]|$)|\/?(?:[?#]|$))/u.test(
    href.slice(organizationSlug.length + 1),
  );
