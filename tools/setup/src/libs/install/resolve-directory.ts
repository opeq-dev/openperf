import { homedir, userInfo } from "node:os";
import { join, resolve } from "node:path";

export const resolveDirectory = (flag: string | undefined) => {
  return resolve(flag ?? (userInfo().uid === 0 ? "/opt/openperf" : join(homedir(), "openperf")));
};
