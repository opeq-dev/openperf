import { useSearch } from "@tanstack/react-router";

export const useSocialSignInError = () =>
  useSearch({
    strict: false,
    select: (search) => (typeof search.error === "string" ? search.error : ""),
  });
