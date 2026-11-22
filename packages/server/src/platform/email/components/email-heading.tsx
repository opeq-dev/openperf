import { Heading, Text } from "react-email";

import { emailColors } from "./constants";

interface EmailHeadingProps {
  description?: string | undefined;
  title: string;
}

export const EmailHeading = ({ description, title }: EmailHeadingProps) => (
  <>
    <Heading
      as="h1"
      className="text-default"
      style={{
        margin: 0,
        color: emailColors.light.default,
        fontSize: 18,
        lineHeight: "22px",
        fontWeight: 600,
      }}
    >
      {title}
    </Heading>
    {description && (
      <Text
        className="text-muted"
        style={{
          margin: "4px 0 0",
          color: emailColors.light.muted,
          fontSize: 14,
          lineHeight: "18px",
        }}
      >
        {description}
      </Text>
    )}
  </>
);
