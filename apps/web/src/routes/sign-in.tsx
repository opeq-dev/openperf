import { createFileRoute, Outlet, redirect } from "@tanstack/react-router";
import { z } from "zod";

import { AuthLayout } from "@/features/auth/widgets";
import { isSafeRedirectPath } from "@/libs/auth";

const searchSchema = z.object({
  redirect: z
    .string()
    .refine((value) => isSafeRedirectPath(value))
    .optional()
    .catch(undefined),
  error: z.string().optional().catch(undefined),
});

const SignInLayout = () => (
  <AuthLayout>
    <Outlet />
  </AuthLayout>
);

export const Route = createFileRoute("/sign-in")({
  validateSearch: searchSchema,
  beforeLoad: ({ context, search }) => {
    if (context.session) {
      throw redirect({ href: search.redirect ?? "/" });
    }
  },
  component: SignInLayout,
});
