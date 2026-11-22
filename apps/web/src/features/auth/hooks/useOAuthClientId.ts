import { useSearch } from "@tanstack/react-router";

export const useOAuthClientId = () =>
  useSearch({ from: "/oauth/sign-in", shouldThrow: false, select: (search) => search.client_id }) ??
  "";
