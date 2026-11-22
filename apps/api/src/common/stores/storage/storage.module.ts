import { Module } from "@nestjs/common";
import { createObjectStorage } from "@openperf/server/storage";

import { ENVIRONMENT, type Environment } from "../../../config";
import { OBJECT_STORAGE } from "./constants";

@Module({
  providers: [
    {
      provide: OBJECT_STORAGE,
      useFactory: (environment: Environment) => createObjectStorage(environment),
      inject: [ENVIRONMENT],
    },
  ],
  exports: [OBJECT_STORAGE],
})
export class StorageModule {}
