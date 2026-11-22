import { type ApiSession, fetchApi } from "../api";

interface PostApiParams {
  body: Record<string, unknown>;
  path: string;
  session: ApiSession;
}

export const postApi = async ({ body, path, session }: PostApiParams): Promise<unknown> => {
  const response = await fetchApi({ method: "POST", path, session, body });

  if (!response.ok) {
    throw new Error(`POST ${path} failed with ${response.status}: ${await response.text()}`);
  }

  return response.json();
};
