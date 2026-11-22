import { useLingui } from "@lingui/react/macro";
import { Code } from "@openperf/deft";

interface QueryStatementProps {
  statement: string;
}

export const QueryStatement = ({ statement }: QueryStatementProps) => {
  const { t } = useLingui();

  return (
    <div>
      <Code.Root aria-label={t`Statement`} code={statement} language="sql" lineNumbers={false} />
    </div>
  );
};
