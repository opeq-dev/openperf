import { type Span, SpanStatusCode } from "@opentelemetry/api";
import {
  ATTR_ERROR_TYPE,
  ATTR_HTTP_RESPONSE_STATUS_CODE,
} from "@opentelemetry/semantic-conventions";

export interface SetResponseStatusParams {
  errorStatus: number;
  span: Span;
  status: number;
}

export const setResponseStatus = ({ errorStatus, span, status }: SetResponseStatusParams): void => {
  span.setAttribute(ATTR_HTTP_RESPONSE_STATUS_CODE, status);

  if (status >= errorStatus) {
    span.setAttribute(ATTR_ERROR_TYPE, String(status));
    span.setStatus({ code: SpanStatusCode.ERROR });
  }
};
