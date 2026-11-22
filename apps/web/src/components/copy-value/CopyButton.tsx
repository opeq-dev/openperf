import { useLingui } from "@lingui/react/macro";
import { Button } from "@openperf/deft";
import { IconCheck, IconCopy } from "@tabler/icons-react";
import { useState } from "react";
import { useCopyToClipboard, useTimeout } from "usehooks-ts";

interface CopyButtonProps {
  value: string;
}

export const CopyButton = ({ value }: CopyButtonProps) => {
  const { t } = useLingui();
  const [copied, copy] = useCopyToClipboard();
  const [confirmed, setConfirmed] = useState(false);
  useTimeout(() => setConfirmed(false), confirmed ? 1200 : null);
  const isCopied = confirmed && copied === value;

  return (
    <Button.Root
      aria-label={isCopied ? t`Copied` : t`Copy`}
      onClick={() => {
        void copy(value);
        setConfirmed(true);
      }}
      shape="square"
      size="xs"
      variant="ghost"
    >
      {isCopied ? <IconCheck /> : <IconCopy />}
    </Button.Root>
  );
};
