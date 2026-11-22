import { useLingui } from "@lingui/react/macro";

import { parseTransactionName } from "@/libs/transaction";

interface TransactionKindProps {
  name: string;
  op?: string | undefined;
}

export const TransactionKind = ({ name, op }: TransactionKindProps) => {
  const { i18n } = useLingui();
  const label = parseTransactionName({ i18n, name, op }).label;
  return label ? <span className="text-muted">{label}</span> : null;
};
