import { z } from "zod";

export const userAvatarResponse = z
  .object({ image: z.string().nullable() })
  .meta({ id: "UserAvatar" });
