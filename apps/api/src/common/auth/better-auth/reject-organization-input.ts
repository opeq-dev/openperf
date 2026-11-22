import { APIError } from "better-auth/api";

interface RejectOrganizationInputParams {
  organization: { logo?: null | string; slug?: null | string };
}

export const rejectOrganizationInput = (params: RejectOrganizationInputParams) => {
  if (params.organization.logo !== undefined) {
    throw new APIError("BAD_REQUEST", {
      message: "Upload the logo through /api/v1/organizations/logo",
    });
  }

  if (
    params.organization.slug &&
    ["invite", "oauth", "onboarding", "organizations", "sign-in"].includes(params.organization.slug)
  ) {
    throw new APIError("BAD_REQUEST", {
      code: "ORGANIZATION_SLUG_RESERVED",
      message: "This slug is reserved",
    });
  }

  return Promise.resolve();
};
