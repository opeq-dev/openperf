import { useLingui } from "@lingui/react/macro";

import { StandaloneErrorPage } from "../components";

export const NotFoundPage = () => {
  const { t } = useLingui();

  return (
    <StandaloneErrorPage
      code="404"
      description={t`The link may be broken, or the page was moved or deleted.`}
      title={t`Page not found`}
    />
  );
};
