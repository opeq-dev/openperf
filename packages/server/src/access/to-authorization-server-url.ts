export const toAuthorizationServerUrl = (apiOrigin: string) => new URL("/api/auth", apiOrigin).href;
