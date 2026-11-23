import { useQuery } from "@tanstack/react-query";

import { getUserAvatar } from "../libs";

interface UseUserAttributeAvatarParams {
  avatar: string | undefined;
  email: string | undefined;
  name: string;
}

export const useUserAttributeAvatar = (params: UseUserAttributeAvatarParams) =>
  useQuery({
    queryKey: ["user-avatar", params.avatar, params.email, params.name],
    queryFn: () => getUserAvatar(params),
    staleTime: Infinity,
  }).data;
