import { Standalone, StepProgress } from "@openperf/deft";
import type { ReactNode } from "react";

import { AUTHORIZATION_STEP_COUNT } from "@/features/authorizations/constants";
import { AuthorizationBridge } from "@/features/authorizations/widgets";

import { useOAuthClientId } from "../../hooks";

interface AuthPanelProps {
  children: ReactNode;
}

export const AuthPanel = ({ children }: AuthPanelProps) => {
  const clientId = useOAuthClientId();

  return (
    <Standalone.Panel>
      {clientId && (
        <>
          <Standalone.Header>
            <AuthorizationBridge clientId={clientId} />
          </Standalone.Header>
          <StepProgress.Root count={AUTHORIZATION_STEP_COUNT} current={1} />
        </>
      )}
      <Standalone.Body>{children}</Standalone.Body>
    </Standalone.Panel>
  );
};
