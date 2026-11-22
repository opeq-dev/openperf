interface BuildOauthAuthorizeUrlParams {
  clientId: string;
  query: Record<string, string>;
  redirectUri: string;
  scope: string;
  state: string;
  url: string;
}

export const buildOauthAuthorizeUrl = (params: BuildOauthAuthorizeUrlParams) => {
  const url = new URL(params.url);

  url.search = new URLSearchParams({
    ...params.query,
    client_id: params.clientId,
    scope: params.scope,
    redirect_uri: params.redirectUri,
    state: params.state,
  }).toString();

  return url.href;
};
