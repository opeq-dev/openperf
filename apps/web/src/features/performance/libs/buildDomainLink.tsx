import { Link } from "@tanstack/react-router";

export const buildDomainLink = (address: string) => (
  <Link
    from="/$organizationSlug"
    search={{ address }}
    to="/$organizationSlug/performance/backend/domain"
  />
);
