interface IsOriginAllowedParams {
  allowedOrigins: readonly string[];
  origin: string | undefined;
}

export const isOriginAllowed = ({ allowedOrigins, origin }: IsOriginAllowedParams) => {
  if (origin === undefined || allowedOrigins.length === 0) {
    return true;
  }

  return allowedOrigins.includes(origin);
};
