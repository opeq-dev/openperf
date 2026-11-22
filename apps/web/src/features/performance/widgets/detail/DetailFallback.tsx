import { useLingui } from "@lingui/react/macro";

import { PageFallback } from "@/components/page-fallback";

import type { PerformanceList } from "../../constants";

interface DetailFallbackProps {
  error: unknown;
  failedTitle: string;
  list: PerformanceList;
  missing: boolean;
  notFound: { description: string; title: string };
}

export const DetailFallback = ({ list, ...props }: DetailFallbackProps) => {
  const { i18n } = useLingui();

  return (
    <PageFallback
      {...props}
      back={{ label: i18n._(list.label), link: { from: "/$organizationSlug", to: list.to } }}
    />
  );
};
