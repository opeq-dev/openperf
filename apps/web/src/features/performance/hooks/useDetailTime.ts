import { useLoaderData, useNavigate } from "@tanstack/react-router";

import { useEntityTimeControls } from "@/libs/page-query";

type EntityTimeSearch = Parameters<typeof useEntityTimeControls>[0]["search"];

export const useDetailTime = (search: EntityTimeSearch) => {
  const navigate = useNavigate();

  return useEntityTimeControls({
    search,
    initialNow: useLoaderData({ strict: false })?.now,
    onChange: (window) =>
      void navigate({ to: ".", search: (prev) => ({ ...prev, window }), replace: true }),
  });
};
