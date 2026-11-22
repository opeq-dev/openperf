import { createContext } from "react";

export interface AuthContextValue {
  isSigningOut: boolean;
  signOut: () => Promise<void>;
}

export const AuthContext = createContext<AuthContextValue | null>(null);
