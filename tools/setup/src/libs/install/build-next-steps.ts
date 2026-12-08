import { DEPLOY_DOCS_URL, SERVICE_PORTS } from "../../constants";
import type { Answers, Install } from "../../types";

interface BuildNextStepsParams {
  answers: Answers;
  install: Install;
}

const PROXY_STEPS = [
  "Point your HTTPS reverse proxy at the loopback ports:",
  ...Object.entries(SERVICE_PORTS).map(([name, port]) => `  ${name.padEnd(9)} → 127.0.0.1:${port}`),
  `  ${DEPLOY_DOCS_URL}`,
  "",
];

export const buildNextSteps = (params: BuildNextStepsParams) => {
  return [
    ...(params.install.proxy === "external" && params.answers.site.kind === "domain"
      ? PROXY_STEPS
      : []),
    ...(params.answers.signIn.method === "log"
      ? ["Sign-in codes:  openperf-setup logs worker-jobs", ""]
      : []),
    `Settings: ${params.install.directory}/.env.production`,
    "Apply changes:  openperf-setup up",
    "Update:         openperf-setup upgrade",
  ].join("\n");
};
