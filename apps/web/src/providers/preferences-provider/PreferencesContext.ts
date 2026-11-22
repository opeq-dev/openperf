import { createContext } from "react";

import type { PreferencesValue } from "./types";

export const PreferencesContext = createContext<null | PreferencesValue>(null);
