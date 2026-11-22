import type { ApiOptions } from "../../types";
import type { SETTING_ENV_NAMES } from "./constants";

export type SettingName = keyof typeof SETTING_ENV_NAMES;

export interface Target extends ApiOptions {
  projectId: string;
  release: string;
}
