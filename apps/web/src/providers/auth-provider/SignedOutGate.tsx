import { useLocation, useRouter } from "@tanstack/react-router";
import { type ReactNode, useEffect } from "react";

import { isSignInPath } from "@/libs/auth";
import { StandaloneLayout } from "@/widgets/standalone-layout";

interface SignedOutGateProps {
  children: ReactNode;
}

export const SignedOutGate = ({ children }: SignedOutGateProps) => {
  const router = useRouter();
  const signInPath = useLocation({ select: (location) => isSignInPath(location.pathname) });

  useEffect(() => {
    if (!signInPath) {
      void router.invalidate();
    }
  }, [router, signInPath]);

  return signInPath ? children : <StandaloneLayout />;
};
