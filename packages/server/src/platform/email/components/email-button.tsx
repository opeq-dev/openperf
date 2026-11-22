import { Button, Section } from "react-email";

import { emailColors } from "./constants";

interface EmailButtonProps {
  children: string;
  href: string;
}

export const EmailButton = ({ children, href }: EmailButtonProps) => (
  <Section style={{ textAlign: "right" }}>
    <Button
      className="text-onAccent bg-accent"
      href={href}
      style={{
        padding: "5px 10px",
        borderRadius: 6,
        backgroundColor: emailColors.light.accent,
        color: emailColors.light.onAccent,
        fontSize: 14,
        lineHeight: "18px",
        fontWeight: 500,
      }}
    >
      {children}
    </Button>
  </Section>
);
