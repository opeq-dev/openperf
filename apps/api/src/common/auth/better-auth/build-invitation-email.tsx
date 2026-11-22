import {
  EmailButton,
  EmailHeading,
  EmailLayout,
  EmailListItem,
  renderEmail,
} from "@openperf/server/email";
import { capitalize } from "radashi";

interface BuildInvitationEmailParams {
  appOrigin: string;
  invitationId: string;
  inviterName: string;
  organizationName: string;
  organizationSlug: string;
  role: string;
}

export const buildInvitationEmail = async (params: BuildInvitationEmailParams) => {
  const url = new URL(`/invite/${encodeURIComponent(params.invitationId)}`, params.appOrigin).href;
  const summary = `${params.inviterName} invited you to join ${params.organizationName} on OpenPerf as ${params.role}.`;

  return {
    subject: `Join ${params.organizationName} on OpenPerf`,
    text: `${summary}\n\nAccept the invitation: ${url}\n\nThe link expires in 48 hours.`,
    html: await renderEmail(
      <EmailLayout
        appOrigin={params.appOrigin}
        footer="The link expires in 48 hours."
        preview={summary}
      >
        <EmailHeading
          description={`${params.inviterName} invited you to join the team.`}
          title={`Join ${params.organizationName}`}
        />
        <EmailListItem
          badge={capitalize(params.role)}
          description={`${new URL(params.appOrigin).host}/${params.organizationSlug}`}
          initial={params.organizationName.charAt(0).toUpperCase()}
          label={params.organizationName}
        />
        <EmailButton href={url}>Accept invitation</EmailButton>
      </EmailLayout>,
    ),
  };
};
