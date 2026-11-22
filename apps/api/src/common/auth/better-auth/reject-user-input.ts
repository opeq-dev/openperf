import { APIError } from "better-auth/api";

interface RejectUserInputContext {
  path?: string | undefined;
}

interface RejectUserInputUser {
  image?: null | string | undefined;
}

export const rejectUserInput = (
  user: RejectUserInputUser,
  context: null | RejectUserInputContext,
) => {
  if (context?.path === "/update-user" && user.image !== undefined) {
    throw new APIError("BAD_REQUEST", {
      message: "Upload the avatar through /api/v1/users/me/avatar",
    });
  }

  return Promise.resolve();
};
