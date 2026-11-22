import { createFileRoute } from "@tanstack/react-router";

import { SignInEmailPage } from "@/features/auth/pages";

export const Route = createFileRoute("/sign-in/email")({ component: SignInEmailPage });
