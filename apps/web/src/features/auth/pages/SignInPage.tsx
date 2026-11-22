import { AuthPanel, SignInHeading, SignInMethods } from "../widgets";

export const SignInPage = () => (
  <>
    <SignInHeading />
    <AuthPanel>
      <SignInMethods />
    </AuthPanel>
  </>
);
