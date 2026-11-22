import { Children, type ReactNode } from "react";
import { Body, Column, Container, Head, Html, Img, Preview, Row, Section, Text } from "react-email";

import { emailColors, emailFonts } from "./constants";

interface EmailLayoutProps {
  appOrigin: string;
  aside?: ReactNode;
  children: ReactNode;
  footer?: ReactNode;
  preview: string;
}

const darkStyles = Object.entries(emailColors.dark)
  .map(
    ([token, value]) =>
      `.bg-${token}{background-color:${value}!important}.text-${token}{color:${value}!important}.border-${token}{border-color:${value}!important}`,
  )
  .join("");

export const EmailLayout = ({ appOrigin, aside, children, footer, preview }: EmailLayoutProps) => (
  <Html lang="en">
    <Head>
      <meta content="light dark" name="color-scheme" />
      <meta content="light dark" name="supported-color-schemes" />
      <style>{`@media (prefers-color-scheme: dark){${darkStyles}}`}</style>
    </Head>
    <Preview>{preview}</Preview>
    <Body className="bg-page" style={{ fontFamily: emailFonts.sans }}>
      <Container style={{ maxWidth: 444, padding: "56px 12px 72px" }}>
        <Section
          className="bg-panel"
          style={{ backgroundColor: emailColors.light.panel, borderRadius: 12, padding: 24 }}
        >
          <Row>
            <Column>
              <Img
                alt="OpenPerf"
                className="bg-raised border-ring"
                height={22}
                src={new URL("/email/logo.png", appOrigin).href}
                style={{
                  padding: 8,
                  border: `1px solid ${emailColors.light.ring}`,
                  borderRadius: 10,
                  backgroundColor: emailColors.light.raised,
                }}
                width={22}
              />
            </Column>
            {aside && <Column align="right">{aside}</Column>}
          </Row>
          {Children.map(
            children,
            (child) => child && <Section style={{ paddingTop: 20 }}>{child}</Section>,
          )}
        </Section>
        <Section style={{ padding: "16px 4px 0" }}>
          {footer && (
            <Text
              className="text-muted"
              style={{
                margin: "0 0 12px",
                color: emailColors.light.muted,
                fontSize: 12,
                lineHeight: "16px",
              }}
            >
              {footer}
            </Text>
          )}
          <Text
            className="text-subtle"
            style={{ margin: 0, color: emailColors.light.subtle, fontSize: 12, lineHeight: "16px" }}
          >
            <span
              className="text-secondary"
              style={{ color: emailColors.light.secondary, fontWeight: 600 }}
            >
              OpenPerf
            </span>{" "}
            · Errors, traces and logs of your apps in one place.
          </Text>
        </Section>
      </Container>
    </Body>
  </Html>
);
