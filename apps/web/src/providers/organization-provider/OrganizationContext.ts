import { createContext } from "react";

import type { OrganizationValue } from "./types";

export const OrganizationContext = createContext<null | OrganizationValue>(null);
