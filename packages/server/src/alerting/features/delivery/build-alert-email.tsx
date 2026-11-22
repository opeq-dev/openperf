import type { AlertMessage } from "../../../integrations";
import {
  EmailButton,
  EmailCode,
  EmailDot,
  EmailHeading,
  EmailKeyValue,
  EmailLayout,
  EmailLink,
  type EmailMessage,
  renderEmail,
} from "../../../platform/email";
import { alertEmailDots } from "./constants";

interface BuildAlertEmailParams {
  appOrigin: string;
  message: AlertMessage;
  organizationSlug: string;
  to: string;
}

export const buildAlertEmail = async (params: BuildAlertEmailParams): Promise<EmailMessage> => {
  const settingsUrl = new URL(
    `/${encodeURIComponent(params.organizationSlug)}/settings/account/notifications`,
    params.appOrigin,
  ).href;

  return {
    to: params.to,
    subject: `[OpenPerf] ${params.message.title}`,
    text: [
      params.message.title,
      "",
      params.message.summary,
      "",
      ...params.message.fields.map((field) => `${field.label}: ${field.value}`),
      "",
      `Open in OpenPerf: ${params.message.url}`,
      "",
      `You get this email because you subscribed to an alert rule. Manage alert emails: ${settingsUrl}`,
    ].join("\n"),
    html: await renderEmail(
      <EmailLayout
        appOrigin={params.appOrigin}
        aside={
          <EmailDot tone={alertEmailDots[params.message.tone].tone}>
            {alertEmailDots[params.message.tone].label}
          </EmailDot>
        }
        footer={
          <>
            You get this email because you subscribed to an alert rule.{" "}
            <EmailLink href={settingsUrl}>Manage alert emails</EmailLink>
          </>
        }
        preview={params.message.summary}
      >
        <EmailHeading
          description={params.message.summaryFormat === "text" ? params.message.summary : undefined}
          title={params.message.title}
        />
        {params.message.summaryFormat === "code" && params.message.summary.length > 0 && (
          <EmailCode>{params.message.summary}</EmailCode>
        )}
        <EmailKeyValue items={params.message.fields} />
        <EmailButton href={params.message.url}>Open in OpenPerf</EmailButton>
      </EmailLayout>,
    ),
  };
};
