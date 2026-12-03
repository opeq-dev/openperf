import { COMPOSE_FILE } from "../../constants";
import { stackFiles } from "./stack-files";

export const stackVersion =
  /openperf-api:\$\{OPENPERF_VERSION:-(?<version>[^}]+)\}/u.exec(stackFiles[COMPOSE_FILE])
    ?.groups?.["version"] ?? "0.0.0";
