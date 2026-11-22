import { Link } from "@tanstack/react-router";

interface BuildQueryLinkParams {
  dbSystem: string;
  description: string;
}

export const buildQueryLink = ({ description, dbSystem }: BuildQueryLinkParams) => (
  <Link
    from="/$organizationSlug"
    search={{ description, dbSystem }}
    to="/$organizationSlug/performance/backend/query"
  />
);
