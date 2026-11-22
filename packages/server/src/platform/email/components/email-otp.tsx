import { Text } from "react-email";

import { emailColors } from "./constants";

interface EmailOtpProps {
  code: string;
}

export const EmailOtp = ({ code }: EmailOtpProps) => (
  <Text
    className="border-border bg-control text-default"
    style={{
      margin: 0,
      paddingLeft: "0.5em",
      border: `1px solid ${emailColors.light.border}`,
      borderRadius: 8,
      backgroundColor: emailColors.light.control,
      color: emailColors.light.default,
      fontSize: 24,
      lineHeight: "50px",
      fontWeight: 600,
      letterSpacing: "0.5em",
      textAlign: "center",
      fontVariantNumeric: "tabular-nums",
    }}
  >
    {code}
  </Text>
);
