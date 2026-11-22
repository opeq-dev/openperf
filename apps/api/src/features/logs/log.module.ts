import { Module } from "@nestjs/common";

import { ClickhouseModule } from "../../common/stores";
import { OrganizationModule } from "../organizations";
import { LogController } from "./log.controller";

@Module({
  imports: [ClickhouseModule, OrganizationModule],
  controllers: [LogController],
})
export class LogModule {}
