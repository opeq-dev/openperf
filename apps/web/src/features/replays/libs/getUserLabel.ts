import type { ReplaySummary } from "@/libs/api";

export const getUserLabel = (user: NonNullable<ReplaySummary["user"]>): string => {
  return user.name || user.email || user.id;
};
