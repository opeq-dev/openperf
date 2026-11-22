import { Module } from "@nestjs/common";

import { ClickhouseModule } from "../../common/stores";
import { OrganizationModule } from "../organizations";
import { PerformanceController } from "./performance.controller";

@Module({
  imports: [ClickhouseModule, OrganizationModule],
  controllers: [PerformanceController],
})
export class PerformanceModule {}
