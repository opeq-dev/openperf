import { Module } from "@nestjs/common";

import { ClickhouseModule } from "../../common/stores";
import { HealthController } from "./health.controller";

@Module({
  imports: [ClickhouseModule],
  controllers: [HealthController],
})
export class HealthModule {}
