import {
  EmailHeading,
  EmailLayout,
  EmailNote,
  EmailOtp,
  renderEmail,
} from "@openperf/server/email";

interface BuildEmailChangeCodeEmailParams {
  appOrigin: string;
  code: string;
}

export const buildEmailChangeCodeEmail = async ({
  appOrigin,
  code,
}: BuildEmailChangeCodeEmailParams) => ({
  subject: `${code} is your OpenPerf email confirmation code`,
  text: `Enter ${code} in OpenPerf to confirm this email address.\n\nIt expires in 5 minutes. If you didn't change your email, ignore this email.`,
  html: await renderEmail(
    <EmailLayout appOrigin={appOrigin} preview="Enter it in OpenPerf to confirm this address.">
      <EmailHeading
        description="Enter this code in OpenPerf to confirm this email address. It expires in 5 minutes."
        title="Confirm your email"
      />
      <EmailOtp code={code} />
      <EmailNote>If you didn't change your email, ignore this email.</EmailNote>
    </EmailLayout>,
  ),
});
