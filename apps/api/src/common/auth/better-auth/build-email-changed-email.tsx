import {
  EmailCallout,
  EmailHeading,
  EmailKeyValue,
  EmailLayout,
  renderEmail,
} from "@openperf/server/email";

interface BuildEmailChangedEmailParams {
  appOrigin: string;
  newEmail: string;
}

export const buildEmailChangedEmail = async ({
  appOrigin,
  newEmail,
}: BuildEmailChangedEmailParams) => ({
  subject: "Your OpenPerf email was changed",
  text: `The email of your OpenPerf account was changed to ${newEmail}. Sign-in codes and alerts now go to the new address.\n\nIf you didn't make this change, contact your OpenPerf administrator right away.`,
  html: await renderEmail(
    <EmailLayout appOrigin={appOrigin} preview={`Sign-in codes and alerts now go to ${newEmail}.`}>
      <EmailHeading
        description="Sign-in codes and alerts now go to the new address."
        title="Your email was changed"
      />
      <EmailKeyValue items={[{ label: "New email", value: newEmail }]} />
      <EmailCallout title="Didn't make this change?" tone="danger">
        Contact your OpenPerf administrator right away.
      </EmailCallout>
    </EmailLayout>,
  ),
});
