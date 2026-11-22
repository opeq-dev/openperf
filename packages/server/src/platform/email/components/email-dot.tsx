import type { ReactNode } from "react";

import { emailColors } from "./constants";

interface EmailDotProps {
  children: ReactNode;
  tone: keyof typeof dotTones;
}

const dotTones = {
  danger: { dot: "danger", text: "danger" },
  success: { dot: "success", text: "secondary" },
  accent: { dot: "accent", text: "accentFg" },
} as const;

export const EmailDot = ({ children, tone }: EmailDotProps) => (
  <span
    className={`text-${dotTones[tone].text}`}
    style={{
      color: emailColors.light[dotTones[tone].text],
      fontSize: 14,
      lineHeight: "18px",
      fontWeight: 500,
      whiteSpace: "nowrap",
    }}
  >
    <span
      className={`bg-${dotTones[tone].dot}`}
      style={{
        display: "inline-block",
        width: 6,
        height: 6,
        marginRight: 6,
        borderRadius: 3,
        backgroundColor: emailColors.light[dotTones[tone].dot],
        verticalAlign: 2,
      }}
    />
    {children}
  </span>
);
