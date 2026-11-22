interface BuildSignInHrefParams {
  href: string;
  pathname: string;
  searchStr: string;
}

export const buildSignInHref = ({ href, pathname, searchStr }: BuildSignInHrefParams) => {
  if (pathname.startsWith("/oauth/")) {
    return `/oauth/sign-in${searchStr}`;
  }

  return href === "/"
    ? "/sign-in"
    : `/sign-in?${new URLSearchParams({ redirect: href }).toString()}`;
};
