import { zCodeProvider } from "@/libs/api";

import type { CodeProviderId } from "../types";

export const isCodeProvider = (id: string): id is CodeProviderId =>
  zCodeProvider.safeParse(id).success;
