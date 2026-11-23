import type { S3Client } from "bun";

import { deleteObjects } from "../../../platform/storage";
import { SOURCE_MAP_PREFIX } from "./constants";

export const deleteProjectSourceMaps = (
  storage: Pick<S3Client, "delete" | "list">,
  projectId: string,
) => deleteObjects(storage, `${SOURCE_MAP_PREFIX}/${projectId}/`);
