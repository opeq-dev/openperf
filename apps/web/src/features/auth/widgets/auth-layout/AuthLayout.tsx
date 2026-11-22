import type { ReactNode } from "react";

import { AUTHORIZATION_STEP_COUNT } from "@/features/authorizations/constants";
import { AuthorizationBridge } from "@/features/authorizations/widgets";
import { StandaloneLayout } from "@/widgets/standalone-layout";

import { useOAuthClientId } from "../../hooks";

interface AuthLayoutProps {
  children: ReactNode;
}

export const AuthLayout = ({ children }: AuthLayoutProps) => {
  const clientId = useOAuthClientId();

  return (
    <StandaloneLayout
      header={clientId ? <AuthorizationBridge clientId={clientId} /> : undefined}
      steps={clientId ? { count: AUTHORIZATION_STEP_COUNT, current: 1 } : undefined}
    >
      {children}
    </StandaloneLayout>
  );
};
