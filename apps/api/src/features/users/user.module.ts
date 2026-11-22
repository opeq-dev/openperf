import { Module } from "@nestjs/common";

import { ImageModule } from "../../common/images";
import { UserController } from "./user.controller";
import { UserService } from "./user.service";

@Module({
  imports: [ImageModule],
  controllers: [UserController],
  providers: [UserService],
})
export class UserModule {}
