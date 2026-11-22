import type { ApiErrorCode } from "@openperf/shared";

export const buildApiError = (code: ApiErrorCode, message: string) => ({ code, message });
