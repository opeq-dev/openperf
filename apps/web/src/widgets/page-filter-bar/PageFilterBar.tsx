import { useLingui } from "@lingui/react/macro";
import { Button, FilterBar, Input } from "@openperf/deft";
import { IconSearch, IconX } from "@tabler/icons-react";

import { translateLabel } from "@/libs/i18n";
import type { PageQueryBuilder } from "@/libs/page-query";
import { useQueryExpression } from "@/libs/query-expression";

interface PageFilterBarProps {
  builder: PageQueryBuilder;
}

export const PageFilterBar = ({ builder }: PageFilterBarProps) => {
  const { t, i18n } = useLingui();
  const expression = useQueryExpression(builder);
  const placeholder = expression.search
    ? translateLabel(expression.search.placeholder, i18n)
    : t`Filter with key:value…`;

  return (
    <FilterBar.Root>
      <FilterBar.Controls>
        <Input.Root
          aria-label={placeholder}
          extra={
            expression.dirty ? (
              <Button.Root
                aria-label={t`Reset`}
                onClick={expression.clear}
                shape="square"
                size="xs"
                variant="ghost"
              >
                <IconX />
              </Button.Root>
            ) : null
          }
          icon={IconSearch}
          onChange={(event) => expression.setDraft(event.target.value)}
          onKeyDown={(event) => {
            if (event.key === "Enter") {
              expression.flush();
            }
          }}
          placeholder={placeholder}
          type="search"
          value={expression.draft}
        />
      </FilterBar.Controls>
    </FilterBar.Root>
  );
};
