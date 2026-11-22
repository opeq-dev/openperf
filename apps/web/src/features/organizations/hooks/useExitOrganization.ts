import { useQueryClient } from "@tanstack/react-query";

import { getOrganizationListOptions, setActiveOrganization } from "@/libs/api";

export const useExitOrganization = () => {
  const queryClient = useQueryClient();

  return async (organizationId: string) => {
    const organizations = await queryClient.query({
      ...getOrganizationListOptions(),
      staleTime: 0,
    });

    const next = organizations.find((item) => item.id !== organizationId);

    if (next) {
      await setActiveOrganization({ body: { organizationId: next.id }, throwOnError: true });
    }

    window.location.replace(next ? `/${next.slug}/settings/organization/general` : "/onboarding");
  };
};
