import { isErrorResponse } from "./isErrorResponse";

export const attachErrorStatus = (error: unknown, response: Response | undefined) =>
  isErrorResponse(error) && response ? Object.assign(error, { status: response.status }) : error;
