import { createFileRoute } from "@tanstack/react-router";

import { NewOrganizationPage } from "@/features/organizations/pages";

export const Route = createFileRoute("/organizations/new")({ component: NewOrganizationPage });
