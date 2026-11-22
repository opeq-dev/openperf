import { Inject, Injectable, OnApplicationShutdown } from "@nestjs/common";
import {
  ClickhouseConnection as BaseClickhouseConnection,
  getClickhouseConfig,
} from "@openperf/server/clickhouse";

import { ENVIRONMENT, type Environment } from "../../../config";

@Injectable()
export class ClickhouseConnection
  extends BaseClickhouseConnection
  implements OnApplicationShutdown
{
  constructor(@Inject(ENVIRONMENT) environment: Environment) {
    super(getClickhouseConfig(environment));
  }

  onApplicationShutdown() {
    return this.close();
  }
}
