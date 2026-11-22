import { Module } from "@nestjs/common";

import { ClickhouseModule } from "../../common/stores";
import { OrganizationModule } from "../organizations";
import { TraceController } from "./trace.controller";

@Module({
  imports: [ClickhouseModule, OrganizationModule],
  controllers: [TraceController],
})
export class TraceModule {}
