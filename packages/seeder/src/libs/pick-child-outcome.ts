import { faker } from "@faker-js/faker/locale/en";
import { ATTR_ERROR_TYPE, ATTR_HTTP_RESPONSE_STATUS_CODE } from "@openperf/shared/attributes";

import type { Attributes, ChildRole, SpanDraft } from "./types";

const dbTimeoutCodes: Record<string, string> = {
  postgresql: "57014",
  mysql: "3024",
  mongodb: "50",
};

interface ChildOutcome {
  attributes: Attributes;
  status: SpanDraft["status"];
  statusMessage: null | string;
}

interface PickChildOutcomeParams {
  dbSystem: string | undefined;
  httpStatusCode: number | undefined;
  incident: boolean;
  role: ChildRole;
}

const ok = (httpStatusCode: number | undefined): ChildOutcome => ({
  status: "unset",
  statusMessage: null,
  attributes:
    httpStatusCode === undefined ? {} : { [ATTR_HTTP_RESPONSE_STATUS_CODE]: httpStatusCode },
});

const failHttp = (code: number, message: string): ChildOutcome => ({
  status: "error",
  statusMessage: message,
  attributes: { [ATTR_HTTP_RESPONSE_STATUS_CODE]: code, [ATTR_ERROR_TYPE]: String(code) },
});

export const pickChildOutcome = (params: PickChildOutcomeParams): ChildOutcome => {
  if (params.role === "http") {
    if (params.incident && faker.datatype.boolean(0.25)) {
      return failHttp(504, "ETIMEDOUT");
    }

    if (faker.datatype.boolean(0.01)) {
      const code = faker.helpers.arrayElement([429, 502, 503]);
      return failHttp(code, `HTTP ${code}`);
    }

    return ok(params.httpStatusCode);
  }

  if (params.role === "db" && params.incident && faker.datatype.boolean(0.03)) {
    const code = dbTimeoutCodes[params.dbSystem ?? ""] ?? "timeout";

    return {
      status: "error",
      statusMessage: "canceling statement due to statement timeout",
      attributes: { [ATTR_ERROR_TYPE]: code, "db.response.status_code": code },
    };
  }

  return ok(params.httpStatusCode);
};
