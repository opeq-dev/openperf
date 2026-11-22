import type { ErrorGroup } from "@/libs/api";

export type ErrorTriageTarget = Pick<ErrorGroup, "id" | "message" | "status" | "type">;
