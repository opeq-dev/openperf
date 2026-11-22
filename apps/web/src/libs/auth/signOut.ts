import type { QueryClient } from "@tanstack/react-query";

import { authClient } from "./authClient";

export const signOut = async (queryClient: QueryClient) => {
  await authClient.signOut().catch(() => undefined);
  queryClient.clear();
  window.location.replace("/");
};
