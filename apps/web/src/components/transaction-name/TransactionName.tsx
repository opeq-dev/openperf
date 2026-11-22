import { useLingui } from "@lingui/react/macro";

import { parseTransactionName } from "@/libs/transaction";

import { TransactionKind } from "../transaction-kind";

interface TransactionNameProps {
  name: string;
  op?: string | undefined;
}

export const TransactionName = ({ name, op }: TransactionNameProps) => {
  const { i18n } = useLingui();

  return (
    <span title={name}>
      <TransactionKind name={name} op={op} /> {parseTransactionName({ i18n, name, op }).name}
    </span>
  );
};
