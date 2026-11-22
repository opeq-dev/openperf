import type { I18n } from "@lingui/core";
import { sift } from "radashi";

import type { ProjectSummary } from "@/libs/api";

import { getProjectFrameworkLabel } from "./getProjectFrameworkLabel";
import { getProjectTypeLabel } from "./getProjectTypeLabel";

interface FormatProjectKindParams {
  i18n: I18n;
  project: Pick<ProjectSummary, "framework" | "type">;
}

export const formatProjectKind = (params: FormatProjectKindParams) =>
  sift([
    getProjectTypeLabel(params.project.type, params.i18n),
    params.project.framework
      ? getProjectFrameworkLabel(params.project.framework, params.i18n)
      : null,
  ]).join(" · ");
