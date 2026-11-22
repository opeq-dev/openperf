import {
  EmailButton,
  EmailHeading,
  EmailLayout,
  EmailNote,
  EmailOtp,
  renderEmail,
} from "@openperf/server/email";

interface BuildSignInCodeEmailParams {
  appOrigin: string;
  code: string;
  email: string;
}

export const buildSignInCodeEmail = async ({
  appOrigin,
  code,
  email,
}: BuildSignInCodeEmailParams) => {
  const url = `${new URL("/sign-in/code", appOrigin).href}#${new URLSearchParams({ email, code })}`;

  return {
    subject: `${code} is your OpenPerf sign-in code`,
    text: `Your OpenPerf sign-in code is ${code}.\n\nOr open this link to sign in: ${url}\n\nIt expires in 5 minutes. If you didn't try to sign in, ignore this email.`,
    html: await renderEmail(
      <EmailLayout appOrigin={appOrigin} preview="It expires in 5 minutes.">
        <EmailHeading
          description="Enter this code in OpenPerf or use the button to sign in. It expires in 5 minutes."
          title="Sign in to OpenPerf"
        />
        <EmailOtp code={code} />
        <EmailButton href={url}>Sign in to OpenPerf</EmailButton>
        <EmailNote>If you didn't try to sign in, ignore this email.</EmailNote>
      </EmailLayout>,
    ),
  };
};
