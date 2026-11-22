interface GetIntegrationUrlParams {
  apiOrigin: string;
  path: string;
}

export const getIntegrationUrl = (params: GetIntegrationUrlParams) =>
  new URL(`/api/v1/integrations/${params.path}`, params.apiOrigin).href;
