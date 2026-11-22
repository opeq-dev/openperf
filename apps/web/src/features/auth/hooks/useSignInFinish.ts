import { useQueryClient } from "@tanstack/react-query";
import { useRouter } from "@tanstack/react-router";

import { sessionQueryKey } from "@/libs/auth";

export const useSignInFinish = () => {
  const queryClient = useQueryClient();
  const router = useRouter();

  return async () => {
    await queryClient.refetchQueries({ queryKey: sessionQueryKey });
    await router.invalidate();
  };
};
