export interface ApiErrorParams {
  code: string;
  message: string;
  requestId: string | undefined;
  status: number;
}

export class ApiError extends Error {
  readonly code: string;
  readonly requestId: string | undefined;
  readonly status: number;

  constructor({ code, message, requestId, status }: ApiErrorParams) {
    super(message);
    this.name = "ApiError";
    this.code = code;
    this.requestId = requestId;
    this.status = status;
  }
}
