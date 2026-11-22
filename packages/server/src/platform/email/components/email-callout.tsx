import type { ReactNode } from "react";
import { Text } from "react-email";

import { emailColors } from "./constants";

interface EmailCalloutProps {
  children: ReactNode;
  title: string;
  tone: keyof typeof calloutTones;
}

const calloutTones = {
  warning: { background: "warningMuted", title: "warning" },
  danger: { background: "dangerMuted", title: "dangerEmphasis" },
} as const;

export const EmailCallout = ({ children, title, tone }: EmailCalloutProps) => (
  <Text
    className={`bg-${calloutTones[tone].background} text-default`}
    style={{
      margin: 0,
      padding: "10px 12px",
      borderRadius: 8,
      backgroundColor: emailColors.light[calloutTones[tone].background],
      color: emailColors.light.default,
      fontSize: 14,
      lineHeight: "18px",
    }}
  >
    <span
      className={`text-${calloutTones[tone].title}`}
      style={{
        display: "block",
        marginBottom: 2,
        color: emailColors.light[calloutTones[tone].title],
        fontWeight: 600,
      }}
    >
      {title}
    </span>
    {children}
  </Text>
);
