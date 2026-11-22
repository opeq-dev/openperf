import { useLocation, useNavigate } from "@tanstack/react-router";

export const useSignInNavigate = () => {
  const navigate = useNavigate();
  const pathname = useLocation({ select: (location) => location.pathname });
  const searchStr = useLocation({ select: (location) => location.searchStr });
  const base = pathname.startsWith("/oauth/") ? "/oauth/sign-in" : "/sign-in";

  return (step: "code" | "email" | "methods", email?: string) =>
    navigate({
      href: `${base}${step === "methods" ? "" : `/${step}`}${searchStr}`,
      state: { email },
    });
};
