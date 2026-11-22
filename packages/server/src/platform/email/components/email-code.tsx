import { Text } from "react-email";

import { emailColors, emailFonts } from "./constants";

interface EmailCodeProps {
  children: string;
}

export const EmailCode = ({ children }: EmailCodeProps) => (
  <Text
    className="bg-code text-default"
    style={{
      margin: 0,
      padding: "6px 12px",
      borderRadius: 8,
      backgroundColor: emailColors.light.code,
      color: emailColors.light.default,
      fontFamily: emailFonts.mono,
      fontSize: 13,
      lineHeight: "20px",
      whiteSpace: "pre-wrap",
      wordBreak: "break-word",
    }}
  >
    {children}
  </Text>
);
