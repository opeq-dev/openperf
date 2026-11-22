import { Link } from "@tanstack/react-router";

export const buildErrorLink = (id: string) => (
  <Link from="/$organizationSlug" params={{ id }} to="/$organizationSlug/errors/$id" />
);
