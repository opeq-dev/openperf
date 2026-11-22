import type { HTMLAttributes } from "react";

import { cn } from "../../libs/tailwind";
import type { CodeLanguage } from "./types";
import { useCodeTokens } from "./useCodeTokens";

export interface CodeProps extends HTMLAttributes<HTMLPreElement> {
  code: string;
  highlightLine?: number;
  language?: CodeLanguage;
  lineNumbers?: boolean;
  startLine?: number;
}

export const Code = ({
  className,
  code,
  highlightLine,
  language,
  lineNumbers = true,
  startLine = 1,
  ...props
}: CodeProps) => {
  const tokens = useCodeTokens(code, language);

  return (
    <pre
      {...props}
      className={cn(
        "overflow-x-auto rounded-md bg-control-hover py-1.5 font-mono text-code leading-5 text-default",
        className,
      )}
      data-language={language}
      data-slot="code"
    >
      <code className="flex min-w-fit flex-col">
        {code.split("\n").map((line, index) => {
          const number = startLine + index;
          const highlighted = number === highlightLine;

          return (
            <span
              className={cn("flex gap-4 px-3", highlighted && "bg-danger-muted font-medium")}
              data-highlighted={highlighted ? "" : undefined}
              key={number}
            >
              {lineNumbers && (
                <span
                  aria-hidden={true}
                  className={cn(
                    "w-6 shrink-0 text-right text-subtle tabular-nums select-none",
                    highlighted && "text-danger",
                  )}
                >
                  {number}
                </span>
              )}
              <span className="whitespace-pre">
                {tokens?.[index]?.map((token) => (
                  <span key={token.offset} style={{ color: token.color }}>
                    {token.content}
                  </span>
                )) ?? line}
              </span>
            </span>
          );
        })}
      </code>
    </pre>
  );
};
