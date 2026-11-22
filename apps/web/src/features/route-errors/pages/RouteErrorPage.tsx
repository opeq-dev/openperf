import { useLingui } from "@lingui/react/macro";
import { type ErrorComponentProps, useRouter } from "@tanstack/react-router";

import { isErrorResponse, isNotFound } from "@/libs/api";

import { StandaloneErrorPage } from "../components";
import { NotFoundPage } from "./NotFoundPage";

export const RouteErrorPage = ({ error }: ErrorComponentProps) => {
  const { t } = useLingui();
  const router = useRouter();
  const response = isErrorResponse(error) ? error : undefined;

  if (isNotFound(error)) {
    return <NotFoundPage />;
  }

  if (response && "status" in response && response.status === 403) {
    return (
      <StandaloneErrorPage
        code="403"
        description={t`Ask an owner of this organization to give you access.`}
        title={t`You don't have access to this page`}
      />
    );
  }

  return (
    <StandaloneErrorPage
      code="500"
      description={
        response?.requestId
          ? t`We couldn't load this page. Try again in a moment. If it keeps happening, send the request ID to your admin.`
          : t`We couldn't load this page. Try again in a moment. If it keeps happening, contact your admin.`
      }
      onRetry={() => void router.invalidate()}
      requestId={response?.requestId}
      title={t`Something went wrong`}
    />
  );
};
