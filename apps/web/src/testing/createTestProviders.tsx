import { setupI18n } from "@lingui/core";
import { I18nProvider } from "@lingui/react";
import { QueryClientProvider } from "@tanstack/react-query";
import type { ReactNode } from "react";

import { installApiErrorStatus } from "@/libs/api";
import { createQueryClient } from "@/libs/react-query";
import { OrganizationContext, type OrganizationValue } from "@/providers/organization-provider";

export const createTestProviders = (organization: null | OrganizationValue = null) => {
  installApiErrorStatus();
  const i18n = setupI18n({ locale: "en", messages: { en: {} } });
  const queryClient = createQueryClient(i18n);

  const wrapper = ({ children }: { children: ReactNode }) => (
    <I18nProvider i18n={i18n}>
      <QueryClientProvider client={queryClient}>
        <OrganizationContext.Provider value={organization}>{children}</OrganizationContext.Provider>
      </QueryClientProvider>
    </I18nProvider>
  );

  return { queryClient, wrapper };
};
