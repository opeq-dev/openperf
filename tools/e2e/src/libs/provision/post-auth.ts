import { API_URL, DASHBOARD_ORIGIN } from "../../testing/constants";

interface PostAuthParams {
  body: Record<string, unknown>;
  cookie?: string;
  path: string;
}

export const postAuth = async ({ body, cookie, path }: PostAuthParams) => {
  const response = await fetch(`${API_URL}/api/auth${path}`, {
    method: "POST",
    headers: {
      "content-type": "application/json",
      origin: DASHBOARD_ORIGIN,
      ...(cookie ? { cookie } : {}),
    },
    body: JSON.stringify(body),
  });

  if (!response.ok) {
    throw new Error(
      `POST /api/auth${path} failed with ${response.status}: ${await response.text()}`,
    );
  }

  return response;
};
