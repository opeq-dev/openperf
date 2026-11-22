import { useSuspenseQuery } from "@tanstack/react-query";
import { useParams, useRouter } from "@tanstack/react-router";
import { type ReactNode, useEffect } from "react";

import {
  getOrganizationListOptions,
  type Organization,
  projectFindAllOptions,
  setActiveOrganization,
} from "@/libs/api";
import { sessionQueryOptions } from "@/libs/auth";

import { OrganizationContext } from "./OrganizationContext";
import { OrganizationPending } from "./OrganizationPending";

interface OrganizationProviderProps {
  children: ReactNode;
}

interface OrganizationScopeProps extends OrganizationProviderProps {
  organization: Organization;
  organizations: Organization[];
}

const OrganizationScope = ({ organization, organizations, children }: OrganizationScopeProps) => {
  const projects = useSuspenseQuery(projectFindAllOptions());

  return (
    <OrganizationContext.Provider value={{ organization, organizations, projects: projects.data }}>
      {children}
    </OrganizationContext.Provider>
  );
};

export const OrganizationProvider = ({ children }: OrganizationProviderProps) => {
  const router = useRouter();
  const params = useParams({ from: "/$organizationSlug" });
  const session = useSuspenseQuery(sessionQueryOptions());
  const organizations = useSuspenseQuery(getOrganizationListOptions());

  const organization = organizations.data.find((item) => item.slug === params.organizationSlug);
  const activeOrganizationId = session.data?.session.activeOrganizationId;

  useEffect(() => {
    if (!organization) {
      void router.invalidate();
    }
  }, [organization, router]);

  useEffect(() => {
    if (organization && organization.id !== activeOrganizationId) {
      void setActiveOrganization({ body: { organizationId: organization.id } });
    }
  }, [organization, activeOrganizationId]);

  if (!organization) {
    return <OrganizationPending />;
  }

  return (
    <OrganizationScope organization={organization} organizations={organizations.data}>
      {children}
    </OrganizationScope>
  );
};
