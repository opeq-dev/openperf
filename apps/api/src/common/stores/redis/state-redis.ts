import type { OnApplicationShutdown } from "@nestjs/common";
import { RedisClient } from "bun";

export class StateRedis implements OnApplicationShutdown {
  private readonly client: RedisClient;

  constructor(url: string) {
    this.client = new RedisClient(url, { connectionTimeout: 500 });
  }

  send(command: string, args: readonly string[]) {
    return this.client.send(command, [...args]);
  }

  onApplicationShutdown() {
    this.client.close();
  }
}
