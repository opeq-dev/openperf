interface GetOrganizationLogoUrlParams {
  apiOrigin: string;
  organizationId: string;
  version: string;
}

export const getOrganizationLogoUrl = (params: GetOrganizationLogoUrlParams) =>
  new URL(`/api/v1/organizations/${params.organizationId}/logo/${params.version}`, params.apiOrigin)
    .href;
