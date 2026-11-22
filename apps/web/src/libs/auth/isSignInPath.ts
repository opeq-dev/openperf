export const isSignInPath = (pathname: string) => /^\/(?:oauth\/)?sign-in(?:\/|$)/u.test(pathname);
