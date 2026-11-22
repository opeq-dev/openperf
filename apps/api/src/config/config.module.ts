import { type DynamicModule, Module } from "@nestjs/common";

import { ENVIRONMENT } from "./constants";
import type { Environment } from "./environment";

@Module({})
export class ConfigModule {
  static forRoot(environment: Environment): DynamicModule {
    return {
      global: true,
      module: ConfigModule,
      providers: [{ provide: ENVIRONMENT, useValue: environment }],
      exports: [ENVIRONMENT],
    };
  }
}
