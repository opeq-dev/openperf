import { useState } from "react";

export const useSectionRows = <T>(rows: T[], limit: number) => {
  const [expanded, setExpanded] = useState(false);

  return {
    rows: expanded ? rows : rows.slice(0, limit),
    expanded,
    collapsible: rows.length > limit,
    toggle: () => setExpanded((current) => !current),
  };
};
