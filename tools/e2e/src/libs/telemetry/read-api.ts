import { getE2eContext } from "../../testing/get-e2e-context";
import { fetchApi } from "../api";

export const readApi = async (path: string): Promise<unknown> => {
  const response = await fetchApi({ path, session: getE2eContext() });

  if (!response.ok) {
    throw new Error(`GET ${path} failed with ${response.status}: ${await response.text()}`);
  }

  return response.json();
};
