import { createContext } from "react";

export const CalloutToneContext = createContext<"danger" | "neutral" | "warning">("neutral");
