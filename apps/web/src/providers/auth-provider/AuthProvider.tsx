import { Spinner } from "@openperf/deft";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { type ReactNode, useCallback, useState } from "react";

import { sessionQueryOptions, signOut } from "@/libs/auth";
import { StandaloneLayout } from "@/widgets/standalone-layout";

import { AuthContext } from "./AuthContext";
import { SignedOutGate } from "./SignedOutGate";

interface AuthProviderProps {
  children: ReactNode;
}

export const AuthProvider = ({ children }: AuthProviderProps) => {
  const queryClient = useQueryClient();
  const session = useQuery(sessionQueryOptions());
  const [isSigningOut, setIsSigningOut] = useState(false);

  const handleSignOut = useCallback(async () => {
    setIsSigningOut(true);
    await signOut(queryClient);
  }, [queryClient]);

  if (isSigningOut) {
    return (
      <div className="grid min-h-screen place-items-center bg-default">
        <Spinner.Root className="size-8 text-accent" />
      </div>
    );
  }

  if (session.data) {
    return (
      <AuthContext.Provider value={{ isSigningOut, signOut: handleSignOut }}>
        {children}
      </AuthContext.Provider>
    );
  }

  if (session.isPending) {
    return <StandaloneLayout />;
  }

  return <SignedOutGate>{children}</SignedOutGate>;
};
