import { createFileRoute } from "@tanstack/react-router";

import { SignInCodePage } from "@/features/auth/pages";

export const Route = createFileRoute("/sign-in/code")({ component: SignInCodePage });
