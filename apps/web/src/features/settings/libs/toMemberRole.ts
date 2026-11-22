import { type MemberRole, memberRoles } from "@openperf/shared";

export const toMemberRole = (value: null | string | undefined): MemberRole | undefined =>
  memberRoles.find((role) => role === value);
