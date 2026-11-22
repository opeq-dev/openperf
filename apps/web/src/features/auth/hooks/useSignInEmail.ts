import { useLocation } from "@tanstack/react-router";

export const useSignInEmail = () =>
  useLocation({
    select: (location) =>
      location.state.email ?? new URLSearchParams(location.hash).get("email") ?? "",
  });
