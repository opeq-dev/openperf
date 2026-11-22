interface PostAuthParams {
  apiUrl: string;
  body: Record<string, unknown>;
  origin: string;
  path: string;
}

export const postAuth = async ({ apiUrl, body, origin, path }: PostAuthParams) => {
  const response = await fetch(`${apiUrl}/api/auth${path}`, {
    method: "POST",
    headers: { "content-type": "application/json", origin },
    body: JSON.stringify(body),
  });

  if (!response.ok) {
    throw new Error(
      `POST /api/auth${path} failed with ${response.status}: ${await response.text()}`,
    );
  }

  return response;
};
