import { Column, Row, Section } from "react-email";

import { emailColors } from "./constants";

interface EmailListItemProps {
  badge: string;
  description: string;
  initial: string;
  label: string;
}

export const EmailListItem = ({ badge, description, initial, label }: EmailListItemProps) => (
  <Section
    className="bg-raised border-ring"
    style={{
      padding: 4,
      border: `1px solid ${emailColors.light.ring}`,
      borderRadius: 10,
      backgroundColor: emailColors.light.raised,
    }}
  >
    <Row>
      <Column style={{ width: 22, padding: "7px 12px", verticalAlign: "middle" }}>
        <div
          className="text-onInverse bg-inverse"
          style={{
            width: 22,
            height: 22,
            borderRadius: 11,
            backgroundColor: emailColors.light.inverse,
            color: emailColors.light.onInverse,
            fontSize: 10,
            lineHeight: "22px",
            fontWeight: 600,
            textAlign: "center",
          }}
        >
          {initial}
        </div>
      </Column>
      <Column style={{ padding: "7px 0", verticalAlign: "middle" }}>
        <div
          className="text-default"
          style={{
            color: emailColors.light.default,
            fontSize: 14,
            lineHeight: "18px",
            fontWeight: 500,
          }}
        >
          {label}
        </div>
        <div
          className="text-muted"
          style={{ color: emailColors.light.muted, fontSize: 14, lineHeight: "18px" }}
        >
          {description}
        </div>
      </Column>
      <Column align="right" style={{ padding: "7px 12px", verticalAlign: "middle" }}>
        <span
          className="bg-control text-secondary"
          style={{
            padding: "0 6px",
            borderRadius: 5,
            backgroundColor: emailColors.light.control,
            color: emailColors.light.secondary,
            fontSize: 14,
            lineHeight: "18px",
            fontWeight: 600,
            whiteSpace: "nowrap",
          }}
        >
          {badge}
        </span>
      </Column>
    </Row>
  </Section>
);
