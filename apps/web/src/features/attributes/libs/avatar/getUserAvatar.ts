import { getHttpUrl } from "./getHttpUrl";
import { getSha256 } from "./getSha256";

interface GetUserAvatarParams {
  avatar: string | undefined;
  email: string | undefined;
  name: string;
}

export const getUserAvatar = async (params: GetUserAvatarParams) => {
  const email = params.email?.trim().toLowerCase();
  const emailHash = email ? await getSha256(email) : null;

  return {
    src:
      getHttpUrl(params.avatar) ??
      (emailHash ? `https://gravatar.com/avatar/${emailHash}?s=64&d=404` : undefined),
    fallbackSrc: `https://api.dicebear.com/9.x/shapes/svg?seed=${encodeURIComponent(emailHash ?? (await getSha256(params.name)))}`,
  };
};
