import { useEffect, useState } from "react";

import type { CodeLanguage, HighlightedCode } from "./types";

export const useCodeTokens = (code: string, language: CodeLanguage | undefined) => {
  const [highlighted, setHighlighted] = useState<HighlightedCode | null>(null);

  useEffect(() => {
    let active = true;

    if (language) {
      import("./highlightCode")
        .then(({ highlightCode }) => highlightCode(code, language))
        .then((tokens) => {
          if (active) {
            setHighlighted({ code, language, tokens });
          }
        })
        .catch(() => undefined);
    }

    return () => {
      active = false;
    };
  }, [code, language]);

  return highlighted?.code === code && highlighted.language === language
    ? highlighted.tokens
    : null;
};
