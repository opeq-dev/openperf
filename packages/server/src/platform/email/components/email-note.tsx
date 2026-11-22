import type { ReactNode } from "react";
import { Text } from "react-email";

import { emailColors } from "./constants";

interface EmailNoteProps {
  children: ReactNode;
}

export const EmailNote = ({ children }: EmailNoteProps) => (
  <Text
    className="text-muted"
    style={{ margin: 0, color: emailColors.light.muted, fontSize: 14, lineHeight: "18px" }}
  >
    {children}
  </Text>
);
