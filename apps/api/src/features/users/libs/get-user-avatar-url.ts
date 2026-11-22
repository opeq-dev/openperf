interface GetUserAvatarUrlParams {
  apiOrigin: string;
  userId: string;
  version: string;
}

export const getUserAvatarUrl = (params: GetUserAvatarUrlParams) =>
  new URL(`/api/v1/users/${params.userId}/avatar/${params.version}`, params.apiOrigin).href;
