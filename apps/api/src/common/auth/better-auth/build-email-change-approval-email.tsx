import {
  EmailCallout,
  EmailHeading,
  EmailLayout,
  EmailOtp,
  renderEmail,
} from "@openperf/server/email";

interface BuildEmailChangeApprovalEmailParams {
  appOrigin: string;
  code: string;
}

export const buildEmailChangeApprovalEmail = async ({
  appOrigin,
  code,
}: BuildEmailChangeApprovalEmailParams) => ({
  subject: `${code} is your code to change your OpenPerf email`,
  text: `Someone asked to move your OpenPerf account to another email address. Enter ${code} in OpenPerf to approve it.\n\nIt expires in 5 minutes. If it wasn't you, don't share this code and sign out of your other sessions in OpenPerf.`,
  html: await renderEmail(
    <EmailLayout
      appOrigin={appOrigin}
      preview="Someone asked to move your account to another email address."
    >
      <EmailHeading
        description="Someone asked to move your OpenPerf account to another email address. Enter this code in OpenPerf to approve it. It expires in 5 minutes."
        title="Approve the email change"
      />
      <EmailOtp code={code} />
      <EmailCallout title="Wasn't you?" tone="warning">
        Don't share this code and sign out of your other sessions in OpenPerf.
      </EmailCallout>
    </EmailLayout>,
  ),
});
