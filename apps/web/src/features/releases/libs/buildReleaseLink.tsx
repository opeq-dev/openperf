import { Link } from "@tanstack/react-router";

export const buildReleaseLink = (id: string) => (
  <Link from="/$organizationSlug" params={{ id }} to="/$organizationSlug/releases/$id" />
);
