import { API_URL } from "../../testing/constants";
import type { ApiSession } from "./types";

interface FetchApiParams {
  body?: unknown;
  method?: string;
  path: string;
  session: ApiSession;
}

export const fetchApi = ({ body, method = "GET", path, session }: FetchApiParams) =>
  fetch(`${API_URL}${path}`, {
    method,
    headers: {
      cookie: session.cookie,
      "x-organization-id": session.organizationId,
      ...(body === undefined ? {} : { "content-type": "application/json" }),
    },
    ...(body === undefined ? {} : { body: JSON.stringify(body) }),
  });
