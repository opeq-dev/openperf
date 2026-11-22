import { useSessionStorage } from "usehooks-ts";

import { isAppHref } from "@/libs/navigation";

export const useLastAppHref = (organizationSlug: string) => {
  const [href, setHref, removeHref] = useSessionStorage(
    "openperf:last-app-href",
    `/${organizationSlug}/logs`,
    { initializeWithValue: false },
  );

  return [
    isAppHref(href, organizationSlug) ? href : `/${organizationSlug}/logs`,
    setHref,
    removeHref,
  ] as const;
};
