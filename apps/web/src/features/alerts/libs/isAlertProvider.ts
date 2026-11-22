import { zAlertProvider } from "@/libs/api";

import type { AlertProviderId } from "../types";

export const isAlertProvider = (id: string): id is AlertProviderId =>
  zAlertProvider.safeParse(id).success;
