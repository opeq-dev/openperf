import { Plural, Trans } from "@lingui/react/macro";

interface ReleaseNewErrorsProps {
  count: number;
}

export const ReleaseNewErrors = ({ count }: ReleaseNewErrorsProps) =>
  count > 0 ? (
    <span className="text-default">
      <Plural one="# new error" other="# new errors" value={count} />
    </span>
  ) : (
    <Trans>No new errors</Trans>
  );
