import { Avatar, type AvatarRootProps } from "@openperf/deft";

import { useUserAttributeAvatar } from "../hooks";

interface UserAvatarProps extends Pick<AvatarRootProps, "size"> {
  avatar: string | undefined;
  email: string | undefined;
  name: string;
}

export const UserAvatar = ({ avatar, email, name, size = "sm" }: UserAvatarProps) => {
  const resolved = useUserAttributeAvatar({ avatar, email, name });

  return (
    <Avatar.Root alt="" size={size} src={resolved?.src}>
      {resolved?.fallbackSrc && (
        <img alt="" className="size-full" referrerPolicy="no-referrer" src={resolved.fallbackSrc} />
      )}
    </Avatar.Root>
  );
};
