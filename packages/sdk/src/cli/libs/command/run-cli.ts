import { parseArgs } from "node:util";

import { SOURCE_MAP_UPLOAD_MAX_FILE_BYTES } from "@openperf/shared/source-maps";

import { type Env, SDK_VERSION } from "../../../core";
import { createRelease, uploadSourceMaps } from "../../api";
import { ApiError } from "../api";
import { CLI_OPTIONS, USAGE } from "./constants";
import { readTarget } from "./read-target";

export interface RunCliParams {
  args: string[];
  env: Env;
}

const toMegabytes = (bytes: number) => bytes / 1024 / 1024;

const formatError = (error: unknown) => {
  if (error instanceof ApiError) {
    return error.requestId
      ? `${error.message} (${error.code}, request ${error.requestId})`
      : `${error.message} (${error.code})`;
  }

  return error instanceof Error ? error.message : String(error);
};

export const runCli = async ({ args, env }: RunCliParams): Promise<number> => {
  try {
    const { values, positionals } = parseArgs({
      args,
      allowPositionals: true,
      options: CLI_OPTIONS,
    });
    const [group, action, directory, ...rest] = positionals;

    if (values.version) {
      console.log(SDK_VERSION);
      return 0;
    }

    if (values.help) {
      console.log(USAGE);
      return 0;
    }

    if (group === "releases" && action === "create" && directory === undefined) {
      const target = readTarget({ env, values });
      await createRelease({ ...target, ref: values.ref });
      console.log(`Release ${target.release} is ready`);
      return 0;
    }

    if (group === "sourcemaps" && action === "upload" && directory && rest.length === 0) {
      const { skipped, uploaded } = await uploadSourceMaps({
        ...readTarget({ env, values }),
        directory,
        urlPrefix: values["url-prefix"],
      });
      uploaded.forEach((file) => console.log(`  ${file.path}`));
      console.log(
        `Uploaded ${uploaded.length} ${uploaded.length === 1 ? "source map" : "source maps"}`,
      );
      skipped.forEach((file) => {
        console.error(
          `Skipped ${file.path}: ${toMegabytes(file.blob.size).toFixed(1)} MB is over the ${toMegabytes(SOURCE_MAP_UPLOAD_MAX_FILE_BYTES)} MB limit per file`,
        );
      });
      return skipped.length > 0 ? 1 : 0;
    }

    console.error(USAGE);
    return 1;
  } catch (error) {
    console.error(`Error: ${formatError(error)}`);
    return 1;
  }
};
