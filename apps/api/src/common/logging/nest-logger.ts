import { Injectable } from "@nestjs/common";
import { Logger } from "nestjs-pino";

@Injectable()
export class NestLogger extends Logger {
  override log(message: unknown, ...optionalParams: unknown[]) {
    this.debug(message, ...optionalParams);
  }
}
