import { useLingui } from "@lingui/react/macro";
import { IconCheck, IconCopy } from "@tabler/icons-react";
import { useState } from "react";
import { useCopyToClipboard, useTimeout } from "usehooks-ts";

import { cn } from "../../libs/tailwind";
import { Button } from "../button";

interface CodeCopyProps {
  code: string;
}

export const CodeCopy = ({ code }: CodeCopyProps) => {
  const { t } = useLingui();
  const [copied, copy] = useCopyToClipboard();
  const [confirmed, setConfirmed] = useState(false);
  useTimeout(() => setConfirmed(false), confirmed ? 1200 : null);
  const isCopied = confirmed && copied === code;

  return (
    <Button.Root
      aria-label={isCopied ? t`Copied` : t`Copy`}
      className={cn("absolute top-1 right-1 bg-control-hover", "hover:bg-control-pressed")}
      onClick={() => {
        void copy(code);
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
