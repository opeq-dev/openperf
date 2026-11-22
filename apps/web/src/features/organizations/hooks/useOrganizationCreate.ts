import { useLingui } from "@lingui/react/macro";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useRouter } from "@tanstack/react-router";

import { apiOrganizationId } from "@/functions/isomorphic";
import { matchOperation, postOrganizationCreate, setActiveOrganization } from "@/libs/api";
import { authClient, sessionQueryKey, unwrapAuthResult } from "@/libs/auth";

export const useOrganizationCreate = () => {
  const { t } = useLingui();
  const queryClient = useQueryClient();
  const router = useRouter();

  return useMutation({
    mutationFn: async ({
      userName,
      ...input
    }: {
      name: string;
      slug: string;
      userName?: string;
    }) => {
      if (userName) {
        unwrapAuthResult(await authClient.updateUser({ name: userName }));
      }

      const { data } = await postOrganizationCreate({ body: input, throwOnError: true });
      await setActiveOrganization({ body: { organizationId: data.id }, throwOnError: true });
      apiOrganizationId.write(data.id);
      return data;
    },
    onSuccess: async () => {
      await queryClient.refetchQueries(matchOperation("getOrganizationList"));
      await queryClient.refetchQueries({ queryKey: sessionQueryKey });
      await router.invalidate();
    },
    meta: { errorTitle: t`Could not create organization` },
  });
};
