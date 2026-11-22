import { HttpException } from "@nestjs/common";
import type { ApiErrorCode } from "@openperf/shared";

const uploadErrorCodes = new Map<string, ApiErrorCode>([
  ["FST_REQ_FILE_TOO_LARGE", "UPLOAD_TOO_LARGE"],
  ["FST_PARTS_LIMIT", "UPLOAD_LIMIT_EXCEEDED"],
  ["FST_FILES_LIMIT", "UPLOAD_LIMIT_EXCEEDED"],
  ["FST_FIELDS_LIMIT", "UPLOAD_LIMIT_EXCEEDED"],
  ["FST_INVALID_MULTIPART_CONTENT_TYPE", "UPLOAD_INVALID_CONTENT_TYPE"],
]);

export const toHttpException = (error: unknown) => {
  if (
    !(error instanceof Error) ||
    !("statusCode" in error) ||
    typeof error.statusCode !== "number" ||
    error.statusCode >= 500
  ) {
    return error;
  }

  const code = "code" in error ? uploadErrorCodes.get(String(error.code)) : undefined;

  return new HttpException(
    code ? { code, message: error.message } : error.message,
    error.statusCode,
  );
};
