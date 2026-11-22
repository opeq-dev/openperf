import { ToolError } from "./tool-error";

interface ToQueryWindowParams {
  from?: string | undefined;
  to?: string | undefined;
}

export const toQueryWindow = ({ from, to }: ToQueryWindowParams) => {
  const end = to ? Date.parse(to) : Date.now();
  const start = from ? Date.parse(from) : end - 24 * 60 * 60 * 1000;

  if (start >= end) {
    throw new ToolError("from must precede to");
  }

  if (end - start > 90 * 24 * 60 * 60 * 1000) {
    throw new ToolError("The time range must not exceed 90 days");
  }

  return { from: new Date(start).toISOString(), to: new Date(end).toISOString() };
};
