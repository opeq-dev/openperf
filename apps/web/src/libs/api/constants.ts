import type { MessageDescriptor } from "@lingui/core";
import { msg } from "@lingui/core/macro";

export const apiStatusMessages: Record<number, MessageDescriptor> = {
  400: msg`The request was not valid`,
  401: msg`Sign in to continue`,
  403: msg`You don't have permission to do this`,
  404: msg`Not found`,
  409: msg`This conflicts with the current state. Reload and try again.`,
  413: msg`The upload is too large`,
  429: msg`Too many requests. Try again in a moment.`,
  500: msg`The server hit an error. Try again later.`,
};

export const genericErrorMessage: MessageDescriptor = msg`Something went wrong. Try again.`;

export const ORGANIZATION_HEADER = "x-organization-id";

export const SECTION_ROW_LIMIT = 10;
