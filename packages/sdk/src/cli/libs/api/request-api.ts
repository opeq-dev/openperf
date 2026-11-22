import type { ApiOptions } from "../../types";
import { ApiError } from "./api-error";
import type { ErrorBody } from "./types";

export interface RequestApiParams extends ApiOptions {
  body: BodyInit;
  headers?: Record<string, string>;
  method: "POST" | "PUT";
  path: string;
}

const isErrorBody = (value: unknown): value is ErrorBody => {
  return (
    typeof value === "object" &&
    value !== null &&
    "code" in value &&
    typeof value.code === "string" &&
    "message" in value &&
    typeof value.message === "string"
  );
};

export const requestApi = async (params: RequestApiParams): Promise<void> => {
  const response = await fetch(`${params.url.replace(/(?<!\/)\/+$/u, "")}${params.path}`, {
    method: params.method,
    headers: { ...params.headers, authorization: `Bearer ${params.token}` },
    body: params.body,
    redirect: "error",
  }).catch((error: unknown) => {
    const reason = error instanceof Error && error.cause instanceof Error ? error.cause : error;

    throw new Error(
      `Could not reach the OpenPerf API at ${params.url}: ${reason instanceof Error ? reason.message : String(reason)}`,
      { cause: error },
    );
  });

  if (!response.ok) {
    const body: unknown = await response.json().catch(() => null);

    throw isErrorBody(body)
      ? new ApiError({
          code: body.code,
          message: body.message,
          requestId: typeof body.requestId === "string" ? body.requestId : undefined,
          status: response.status,
        })
      : new ApiError({
          code: "UNEXPECTED_RESPONSE",
          message: `OpenPerf API responded with HTTP ${response.status}`,
          requestId: undefined,
          status: response.status,
        });
  }
};
