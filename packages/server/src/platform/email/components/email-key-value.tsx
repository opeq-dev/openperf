import { Column, Row } from "react-email";

import { emailColors } from "./constants";

interface EmailKeyValueProps {
  items: { label: string; value: string }[];
}

export const EmailKeyValue = ({ items }: EmailKeyValueProps) =>
  items.map((item) => (
    <Row key={item.label}>
      <Column
        className="text-muted"
        style={{
          width: 104,
          paddingRight: 16,
          color: emailColors.light.muted,
          fontSize: 14,
          lineHeight: "22px",
          verticalAlign: "top",
        }}
      >
        {item.label}
      </Column>
      <Column
        className="text-default"
        style={{
          color: emailColors.light.default,
          fontSize: 14,
          lineHeight: "22px",
          verticalAlign: "top",
          wordBreak: "break-word",
        }}
      >
        {item.value}
      </Column>
    </Row>
  ));
