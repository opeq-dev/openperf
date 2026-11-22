export const getInvitationErrorCode = (error: unknown) => {
  if (!(error instanceof Error)) {
    return "";
  }

  if ("code" in error && typeof error.code === "string" && error.code) {
    return error.code;
  }

  return "status" in error && error.status === 400 ? "INVITATION_NOT_FOUND" : "";
};
