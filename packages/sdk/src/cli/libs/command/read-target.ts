import { RELEASE_VERSION_MAX_LENGTH, RELEASE_VERSION_PATTERN } from "@openperf/shared/releases";

import type { Env } from "../../../core";
import { SETTING_ENV_NAMES } from "./constants";
import type { SettingName, Target } from "./types";

export interface ReadTargetParams {
  env: Env;
  values: Partial<Record<SettingName, string | undefined>>;
}

const parseRelease = (value: string) => {
  const release = value.trim();

  if (release.length > RELEASE_VERSION_MAX_LENGTH || !RELEASE_VERSION_PATTERN.test(release)) {
    throw new Error(
      `Invalid release "${release}": use up to ${RELEASE_VERSION_MAX_LENGTH} characters without spaces or slashes`,
    );
  }

  return release;
};

export const readTarget = ({ env, values }: ReadTargetParams): Target => {
  const readSetting = (name: SettingName) => {
    const value = values[name] ?? env[SETTING_ENV_NAMES[name]];

    if (!value) {
      throw new Error(`Missing --${name} or ${SETTING_ENV_NAMES[name]}`);
    }

    return value;
  };

  return {
    url: readSetting("url"),
    token: readSetting("token"),
    projectId: readSetting("project"),
    release: parseRelease(readSetting("release")),
  };
};
