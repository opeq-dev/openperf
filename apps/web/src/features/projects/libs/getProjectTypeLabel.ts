import type { I18n, MessageDescriptor } from "@lingui/core";
import { msg } from "@lingui/core/macro";

import type { ProjectType } from "@/libs/api";

const projectTypeLabels: Record<ProjectType, MessageDescriptor> = {
  bun: msg`Bun`,
  node: msg`Node.js`,
  js: msg`JavaScript / Web`,
};

export const getProjectTypeLabel = (type: ProjectType, i18n: I18n) =>
  Object.hasOwn(projectTypeLabels, type) ? i18n._(projectTypeLabels[type]) : type;
