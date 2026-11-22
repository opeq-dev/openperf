import { ARTIFACTS_DIRECTORY } from "../../constants";

interface RunK6ScriptParams {
  script: string;
  variables: Record<string, number | string>;
}

export const runK6Script = async ({ script, variables }: RunK6ScriptParams): Promise<unknown> => {
  const summaryPath = `${ARTIFACTS_DIRECTORY}/k6-summary.json`;

  const flags = Object.entries({ ...variables, LOAD_SUMMARY_PATH: summaryPath }).flatMap(
    ([name, value]) => ["--env", `${name}=${value}`],
  );

  await Bun.$`k6 run --quiet ${flags} ${script}`;

  return Bun.file(summaryPath).json();
};
