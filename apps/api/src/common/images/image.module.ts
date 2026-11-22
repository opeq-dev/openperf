import { Module } from "@nestjs/common";

import { StorageModule } from "../stores";
import { ImageStorageService } from "./image-storage.service";

@Module({
  imports: [StorageModule],
  providers: [ImageStorageService],
  exports: [ImageStorageService],
})
export class ImageModule {}
