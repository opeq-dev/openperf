import { useRouter } from "@tanstack/react-router";

import { getSwitchOrganizationPath } from "../libs";

export const useSwitchOrganization = () => {
  const router = useRouter();

  return (organizationSlug: string) => {
    window.location.replace(
      getSwitchOrganizationPath({
        organizationSlug,
        routeId: router.state.matches.at(-1)?.routeId,
        pathname: router.state.location.pathname,
      }),
    );
  };
};
