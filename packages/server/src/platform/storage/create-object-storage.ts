import { S3Client } from "bun";

import type { ObjectStorageEnv } from "./config";

export const createObjectStorage = (env: ObjectStorageEnv) =>
  env.STORAGE_S3_BUCKET
    ? new S3Client({
        bucket: env.STORAGE_S3_BUCKET,
        ...(env.STORAGE_S3_ENDPOINT ? { endpoint: env.STORAGE_S3_ENDPOINT } : {}),
        ...(env.STORAGE_S3_REGION ? { region: env.STORAGE_S3_REGION } : {}),
        ...(env.STORAGE_S3_ACCESS_KEY_ID ? { accessKeyId: env.STORAGE_S3_ACCESS_KEY_ID } : {}),
        ...(env.STORAGE_S3_SECRET_ACCESS_KEY
          ? { secretAccessKey: env.STORAGE_S3_SECRET_ACCESS_KEY }
          : {}),
      })
    : null;
