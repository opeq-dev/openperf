import { Module } from "@nestjs/common";

import { ClickhouseModule, StorageModule } from "../../common/stores";
import { OrganizationModule } from "../organizations";
import { ReplayController } from "./replay.controller";

@Module({
  imports: [ClickhouseModule, OrganizationModule, StorageModule],
  controllers: [ReplayController],
})
export class ReplayModule {}
